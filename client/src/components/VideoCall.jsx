import { useState, useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { API_URL } from "../utils/api";
import { io } from "socket.io-client";
import { Avatar } from "./ui/Avatar";
import { Button } from "./ui/Button";
import { Dialog } from "./ui/Dialog";
import { Icon } from "./ui/Icon";
import { cn } from "../lib/utils";

const VideoCall = ({
  appointmentId,
  isDoctor,
  remoteName,
  remoteTitle,
  onEndCall,
}) => {
  const { user, userData } = useAuth();
  const { error: showError, success } = useToast();

  const [elapsed, setElapsed] = useState(0);
  const [endOpen, setEndOpen] = useState(false);
  const [showChatHint, setShowChatHint] = useState(false);

  const [localStream, setLocalStream] = useState(null);
  const [callStatus, setCallStatus] = useState("initializing"); // initializing, connecting, connected, ended
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [mediaError, setMediaError] = useState(null);

  // Refs
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const socketRef = useRef(null);

  // Enhanced ICE server configuration
  const iceServers = {
    iceServers: [
      {
        urls: [
          "stun:stun1.l.google.com:19302",
          "stun:stun2.l.google.com:19302",
          "stun:stun3.l.google.com:19302",
          "stun:stun4.l.google.com:19302",
        ],
      },
      // Updated TURN servers
      {
        urls: "turn:openrelay.metered.ca:80",
        username: "openrelayproject",
        credential: "openrelayproject",
      },
      {
        urls: "turn:openrelay.metered.ca:443",
        username: "openrelayproject",
        credential: "openrelayproject",
      },
      {
        urls: "turn:openrelay.metered.ca:443?transport=tcp",
        username: "openrelayproject",
        credential: "openrelayproject",
      },
    ],
    iceCandidatePoolSize: 10,
  };

  // Add this helper function before the useEffect
  const getMediaWithDeviceSelection = async () => {
    try {
      // First try to enumerate all available devices
      console.log("Enumerating media devices...");
      const devices = await navigator.mediaDevices.enumerateDevices();

      // Filter for video input devices
      const videoDevices = devices.filter(
        (device) => device.kind === "videoinput"
      );
      const audioDevices = devices.filter(
        (device) => device.kind === "audioinput"
      );

      console.log(
        `Found ${videoDevices.length} video devices and ${audioDevices.length} audio devices`
      );

      // If we have video devices, try them one by one
      if (videoDevices.length > 0) {
        // Try each video device until one works
        for (const videoDevice of videoDevices) {
          console.log(
            `Attempting to use video device: ${
              videoDevice.label || videoDevice.deviceId
            }`
          );

          try {
            const stream = await navigator.mediaDevices.getUserMedia({
              video: {
                deviceId: { exact: videoDevice.deviceId },
                width: { ideal: 640 },
                height: { ideal: 480 },
                frameRate: { ideal: 15 },
              },
              audio: true,
            });

            console.log(
              `Successfully accessed device: ${
                videoDevice.label || videoDevice.deviceId
              }`
            );
            return stream;
          } catch (err) {
            console.warn(
              `Failed to access video device ${
                videoDevice.label || videoDevice.deviceId
              }:`,
              err
            );
            // Continue to the next device
          }
        }
      }

      // If we reach here, none of the video devices worked, try audio only
      console.log("All video devices failed, trying audio only");
      return await navigator.mediaDevices.getUserMedia({
        video: false,
        audio: true,
      });
    } catch (err) {
      console.error("Device selection failed:", err);
      throw err;
    }
  };

  // Initialize WebRTC and establish connection
  useEffect(() => {
    // Check if we're in a secure context - required for camera access in many browsers
    if (
      window.location.protocol !== "https:" &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      console.error("Video calls require a secure (HTTPS) connection");
      showError(
        "Video calls require a secure (HTTPS) connection. Please use HTTPS to access this site."
      );
      setMediaError("Insecure connection - camera access requires HTTPS");
      setCallStatus("ended");
      return;
    }

    // Check browser support for getUserMedia
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error("getUserMedia not supported in this browser");
      showError(
        "Your browser doesn't support video calls. Please try a modern browser like Chrome, Firefox, or Edge."
      );
      setMediaError("getUserMedia not supported");
      setCallStatus("ended");
      return;
    }

    // Initialize socket connection
    const socket = io(API_URL, {
      transports: ["polling", "websocket"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 20000,
      forceNew: true,
      upgrade: true,
    });
    socketRef.current = socket;

    console.log("Initializing WebRTC connection");

    // Connect to socket and set up event handlers
    socket.on("connect", async () => {
      console.log("Socket connected, ID:", socket.id);

      try {
        // Initialize media with specific constraints and fallbacks
        let stream = null;
        let errorMessage = null;

        // First attempt with standard constraints
        try {
          console.log("Attempting to get media with default constraints");
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 640 },
              height: { ideal: 480 },
              frameRate: { ideal: 24 },
            },
            audio: true,
          });

          console.log("Media stream obtained:", stream);
          console.log("Video tracks:", stream.getVideoTracks().length);
          console.log("Audio tracks:", stream.getAudioTracks().length);

          // Log track details
          stream.getTracks().forEach((track) => {
            console.log(
              `Track ${track.id}: kind=${track.kind}, enabled=${track.enabled}, readyState=${track.readyState}`
            );
          });
        } catch (err) {
          console.error("Default media access failed:", err);

          if (
            err.name === "NotReadableError" ||
            err.name === "NotAllowedError" ||
            err.name === "AbortError"
          ) {
            console.log("Camera access error, trying device-specific approach");
            stream = await getMediaWithDeviceSelection();

            // Check if we got video
            if (stream.getVideoTracks().length === 0) {
              errorMessage = "Camera access failed. Using audio-only mode.";
              setIsVideoOff(true);
            }
          } else {
            throw err;
          }
        }

        if (errorMessage) {
          showError(errorMessage);
        }

        // Check what we actually got
        console.log("Media access successful");
        const videoTracks = stream.getVideoTracks();
        const audioTracks = stream.getAudioTracks();

        console.log(
          `Got ${videoTracks.length} video tracks and ${audioTracks.length} audio tracks`
        );

        if (videoTracks.length > 0) {
          const videoTrack = videoTracks[0];
          console.log("Using video device:", videoTrack.label);
          console.log("Video track settings:", videoTrack.getSettings());
          console.log("Video track constraints:", videoTrack.getConstraints());
        }

        if (audioTracks.length > 0) {
          console.log("Using audio device:", audioTracks[0].label);
          console.log("Audio track settings:", audioTracks[0].getSettings());
          console.log(
            "Audio track constraints:",
            audioTracks[0].getConstraints()
          );
        }

        setLocalStream(stream);

        // Set up local video display
        if (localVideoRef.current) {
          console.log("Setting local video");
          localVideoRef.current.srcObject = stream;

          localVideoRef.current.onloadedmetadata = () => {
            console.log("Local video metadata loaded");
            localVideoRef.current
              .play()
              .then(() => console.log("Local video playing"))
              .catch((err) => console.error("Error playing local video:", err));
          };
        }

        // Join room
        const userId = userData?._id || user?.uid || socket.id;
        const userName = userData?.name || user?.displayName || "User";

        console.log(`Joining room ${appointmentId} as ${userName}`);
        socket.emit("join_video_room", {
          appointmentId,
          userId,
          name: userName,
          isDoctor,
        });

        setCallStatus("connecting");
      } catch (err) {
        console.error("Media initialization failed:", err);
        setMediaError(err.message);
        setCallStatus("ended");
        showError(`Media access failed: ${err.message}`);
      }
    });

    // Socket event handlers
    socket.on("room_joined", ({ users }) => {
      console.log("Room joined, users:", users);

      // If more than one user is present, initialize the peer connection
      if (users.length > 1) {
        console.log("Multiple users in room, creating peer connection");
        createPeerConnection();

        // If we're the doctor, initiate the call
        if (isDoctor) {
          setTimeout(() => {
            if (
              peerConnectionRef.current &&
              peerConnectionRef.current.connectionState !== "connected"
            ) {
              console.log("Doctor initiating call after join");
              createOffer();
            }
          }, 1000);
        }
      }
    });

    // Add handler for signaling errors
    socket.on("signaling_error", ({ message, type }) => {
      console.error(`Signaling error (${type}): ${message}`);
      showError(`Connection error: ${message}. Please try again.`);

      // If it's a critical error, try to reconnect
      if (type === "room_error" || type === "server_error") {
        setTimeout(() => {
          attemptReconnection();
        }, 2000);
      }
    });

    socket.on("user_joined", ({ userId, name }) => {
      console.log(`User joined: ${name} (${userId})`);
      success(`${name} joined the call`);

      // Create peer connection when another user joins
      createPeerConnection();

      // If we're the doctor, initiate the call
      if (isDoctor) {
        setTimeout(() => {
          console.log("Doctor initiating call after user joined");
          createOffer();
        }, 1000);
      }
    });

    socket.on("user_left", ({ userId, name }) => {
      console.log(`User left: ${name} (${userId})`);
      showError(`${name} has left the call`);
      setCallStatus("ended");
    });

    socket.on("offer", async ({ offer }) => {
      console.log("Received offer");
      await handleOffer(offer);
    });

    socket.on("answer", async ({ answer }) => {
      console.log("Received answer");
      await handleAnswer(answer);
    });

    socket.on("ice_candidate", async ({ candidate }) => {
      console.log("Received ICE candidate");
      await handleNewICECandidate(candidate);
    });

    socket.on("call_ended", () => {
      console.log("Remote peer ended the call");
      showError(`${remoteName} ended the call`);
      setCallStatus("ended");
      if (onEndCall) onEndCall();
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err);
      showError(`Connection error: ${err.message}`);
    });

    socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
      if (reason === "io server disconnect") {
        // Server intentionally disconnected, try to reconnect
        socket.connect();
      }
    });

    // Cleanup
    return () => {
      console.log("Cleaning up VideoCall component");
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }

      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }

      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [appointmentId, isDoctor, remoteName, API_URL, user, userData]);

  // Create offer (for initiator)
  const createOffer = async () => {
    try {
      if (!peerConnectionRef.current) {
        console.log("Creating peer connection before creating offer");
        await createPeerConnection();
      }

      console.log("Creating offer with proper constraints");
      const offerOptions = {
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
        iceRestart: true,
      };

      // Ensure we have a clean slate for negotiation
      if (peerConnectionRef.current.signalingState !== "stable") {
        console.log("Signaling state not stable, waiting...");
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      console.log("Creating offer");
      const offer = await peerConnectionRef.current.createOffer(offerOptions);
      console.log("Created offer SDP:", offer.sdp);

      console.log("Setting local description");
      await peerConnectionRef.current.setLocalDescription(offer);

      // Wait for ICE gathering to complete or timeout after 2 seconds
      await new Promise((resolve) => {
        const checkState = () => {
          if (
            peerConnectionRef.current.iceGatheringState === "complete" ||
            peerConnectionRef.current.iceConnectionState === "connected"
          ) {
            resolve();
          } else {
            setTimeout(checkState, 500);
          }
        };

        // Start checking state
        checkState();

        // Set a timeout in case ICE gathering never completes
        setTimeout(resolve, 2000);
      });

      console.log("Sending offer to remote peer with full SDP");
      socketRef.current.emit("offer", {
        appointmentId,
        offer: peerConnectionRef.current.localDescription || offer,
      });
    } catch (error) {
      console.error("Error creating offer:", error);
      showError("Failed to initiate call");
    }
  };

  // Create peer connection and send offer (for initiator)
  const createPeerConnection = async () => {
    try {
      console.log("Creating peer connection");

      // Close any existing peer connection
      if (peerConnectionRef.current) {
        console.log("Closing existing peer connection");
        peerConnectionRef.current.close();
        peerConnectionRef.current = null;
      }

      // Create new RTCPeerConnection with explicit configuration
      const config = {
        ...iceServers,
        sdpSemantics: "unified-plan",
      };

      console.log("Using RTCPeerConnection config:", config);
      const peerConnection = new RTCPeerConnection(config);
      peerConnectionRef.current = peerConnection;

      // Add all media tracks from local stream to peer connection
      if (localStream) {
        const tracks = localStream.getTracks();
        console.log(`Adding ${tracks.length} local tracks to peer connection`);

        for (const track of tracks) {
          try {
            console.log(
              `Adding ${track.kind} track to peer connection:`,
              track.id
            );
            peerConnection.addTrack(track, localStream);
          } catch (err) {
            console.error(`Error adding ${track.kind} track:`, err);
          }
        }
      } else {
        console.warn("No local stream available to add tracks");

        // Try to get media again if we don't have it
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });

          setLocalStream(stream);

          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }

          // Add tracks from newly acquired stream
          stream.getTracks().forEach((track) => {
            peerConnection.addTrack(track, stream);
            console.log(`Added ${track.kind} track after retry`);
          });
        } catch (err) {
          console.error("Failed to get media in retry:", err);
        }
      }

      // Handle incoming tracks from remote peer
      peerConnection.ontrack = (event) => {
        console.log(
          `Received remote ${event.track.kind} track:`,
          event.track.id
        );

        // Always create a new MediaStream for consistency
        let stream;

        if (event.streams && event.streams.length > 0) {
          stream = event.streams[0];
          console.log(
            `Using provided stream with ${stream.getTracks().length} tracks`
          );
        } else {
          // If no stream was provided, create one
          stream = new MediaStream();
          stream.addTrack(event.track);
          console.log(
            `Created new stream with single ${event.track.kind} track`
          );
        }

        // Set the remote video stream and play it
        if (remoteVideoRef.current) {
          console.log(`Setting remote ${event.track.kind} to video element`);

          // For video tracks, we set the entire stream
          if (event.track.kind === "video") {
            remoteVideoRef.current.srcObject = stream;

            remoteVideoRef.current.onloadedmetadata = () => {
              console.log("Remote video metadata loaded");
              remoteVideoRef.current
                .play()
                .then(() => {
                  console.log("Remote video playing successfully");
                  setCallStatus("connected");
                })
                .catch((err) => {
                  console.error("Error playing remote video:", err);
                  showPlayButton();
                });
            };
          }
          // For audio tracks, we just check if we need to add them to existing stream
          else if (event.track.kind === "audio") {
            if (remoteVideoRef.current.srcObject) {
              // If we already have a stream, check if it has an audio track
              const existingStream = remoteVideoRef.current.srcObject;
              if (existingStream.getAudioTracks().length === 0) {
                existingStream.addTrack(event.track);
                console.log("Added audio track to existing stream");
              }
            } else {
              // If no stream yet, create one with just the audio track
              remoteVideoRef.current.srcObject = stream;
              console.log("Set audio-only stream to video element");
            }
          }
        }
      };

      // Create a function to show a play button for autoplay restrictions
      const showPlayButton = () => {
        // Create a play button overlay for autoplay restrictions
        showError("Click to start the remote video");

        // Add a UI element to manually play the video
        const playButton = document.createElement("button");
        playButton.innerText = "Click to Show Remote Video";
        playButton.style.position = "absolute";
        playButton.style.top = "50%";
        playButton.style.left = "50%";
        playButton.style.transform = "translate(-50%, -50%)";
        playButton.style.padding = "12px 20px";
        playButton.style.background = "#3B82F6";
        playButton.style.color = "white";
        playButton.style.border = "none";
        playButton.style.borderRadius = "4px";
        playButton.style.cursor = "pointer";
        playButton.style.zIndex = "100";

        playButton.onclick = () => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current
              .play()
              .then(() => {
                console.log("Remote video playing after user interaction");
                playButton.remove();
              })
              .catch((e) =>
                console.error("Play failed even after user interaction:", e)
              );
          }
        };

        // Add the button to the video container
        if (remoteVideoRef.current && remoteVideoRef.current.parentNode) {
          remoteVideoRef.current.parentNode.appendChild(playButton);
        }
      };

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          console.log("Generated ICE candidate:", event.candidate.candidate);
          socketRef.current.emit("ice_candidate", {
            appointmentId,
            candidate: event.candidate,
          });
        } else {
          console.log("ICE candidate gathering complete");
        }
      };

      // Connection state monitoring
      peerConnection.onconnectionstatechange = () => {
        console.log(
          "Connection state changed:",
          peerConnection.connectionState
        );

        if (peerConnection.connectionState === "connected") {
          console.log("Peer connection established successfully");
          setCallStatus("connected");
          success("Connected to call");
        } else if (peerConnection.connectionState === "disconnected") {
          console.log("Connection disconnected, attempting to reconnect...");
          showError("Connection interrupted. Attempting to reconnect...");
        } else if (peerConnection.connectionState === "failed") {
          console.log("Connection failed");
          showError("Connection failed. Please try rejoining the call.");
          attemptReconnection();
        } else if (peerConnection.connectionState === "closed") {
          console.log("Connection closed");
          setCallStatus("ended");
        }
      };

      // ICE connection state monitoring
      peerConnection.oniceconnectionstatechange = () => {
        console.log("ICE connection state:", peerConnection.iceConnectionState);

        if (peerConnection.iceConnectionState === "failed") {
          console.log("ICE connection failed, attempting reconnection");
          attemptReconnection();
        }
      };

      // Log negotiation needed events
      peerConnection.onnegotiationneeded = () => {
        console.log("Negotiation needed event fired");
        if (isDoctor) {
          setTimeout(() => createOffer(), 500);
        }
      };

      return peerConnection;
    } catch (error) {
      console.error("Error creating peer connection:", error);
      showError("Failed to establish call connection");
      setCallStatus("ended");
    }
  };

  // Handle incoming offer (for non-initiator)
  const handleOffer = async (offer) => {
    try {
      console.log("Handling incoming offer");

      if (!peerConnectionRef.current) {
        console.log("Creating peer connection to handle offer");
        await createPeerConnection();
      }

      const peerConnection = peerConnectionRef.current;

      // Log the received offer SDP for debugging
      console.log("Received offer SDP:", offer.sdp);

      // Create a properly formatted RTCSessionDescription from the offer
      const rtcOffer = new RTCSessionDescription(offer);

      // If we're already setting a remote description, wait for it
      if (peerConnection.signalingState !== "stable") {
        console.log(
          "Signaling state not stable, waiting before setting remote description"
        );
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      console.log("Setting remote description (offer)");
      await peerConnection.setRemoteDescription(rtcOffer);

      console.log("Creating answer");
      const answer = await peerConnection.createAnswer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });

      // Log the created answer SDP for debugging
      console.log("Created answer SDP:", answer.sdp);

      console.log("Setting local description (answer)");
      await peerConnection.setLocalDescription(answer);

      // Wait a moment to let ICE candidates gather
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("Sending answer");
      socketRef.current.emit("answer", {
        appointmentId,
        answer: peerConnection.localDescription || answer,
      });
    } catch (error) {
      console.error("Error handling offer:", error);
      showError("Failed to accept call");

      // Try to recover by restarting the connection
      setTimeout(() => attemptReconnection(), 2000);
    }
  };

  // Handle incoming answer (for initiator)
  const handleAnswer = async (answer) => {
    try {
      if (peerConnectionRef.current) {
        // Log the received answer SDP for debugging
        console.log("Received answer SDP:", answer.sdp);

        console.log("Setting remote description (answer)");
        await peerConnectionRef.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        );

        console.log("Connection setup complete");
      }
    } catch (error) {
      console.error("Error handling answer:", error);
      showError("Failed to establish connection");
    }
  };

  // Handle incoming ICE candidate
  const handleNewICECandidate = async (candidate) => {
    try {
      if (peerConnectionRef.current) {
        console.log("Adding ICE candidate");
        await peerConnectionRef.current.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
      }
    } catch (error) {
      console.error("Error adding ICE candidate:", error);
    }
  };

  // Toggle audio
  const toggleAudio = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsAudioMuted(!isAudioMuted);
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  // End call
  const endCall = () => {
    console.log("Ending call");

    // Stop tracks
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }

    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }

    // Notify server
    if (socketRef.current) {
      socketRef.current.emit("end_call", { appointmentId });
    }

    setCallStatus("ended");

    // Notify parent component
    if (onEndCall) {
      onEndCall();
    }
  };

  // Add a reconnection function after the createPeerConnection function
  const attemptReconnection = () => {
    console.log("Attempting to reconnect WebRTC connection");

    // Close existing peer connection if any
    if (peerConnectionRef.current) {
      try {
        peerConnectionRef.current.close();
        peerConnectionRef.current = null;
      } catch (err) {
        console.error("Error closing peer connection:", err);
      }
    }

    // Check if we still have local media, if not try to reacquire it
    if (
      !localStream ||
      localStream.getTracks().length === 0 ||
      localStream.getTracks().some((track) => !track.enabled)
    ) {
      console.log("Local media missing or disabled, trying to reacquire");
      navigator.mediaDevices
        .getUserMedia({ audio: true, video: true })
        .then((stream) => {
          // Stop any existing local streams
          if (localStream) {
            localStream.getTracks().forEach((track) => track.stop());
          }

          // Set the new stream
          setLocalStream(stream);

          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }

          console.log("Successfully reacquired local media");
        })
        .catch((err) => {
          console.error("Failed to reacquire media:", err);
          showError(
            "Couldn't access camera/microphone. Please check permissions."
          );
        });
    }

    // Try to create a new peer connection after a short delay
    setTimeout(() => {
      try {
        if (callStatus !== "ended") {
          setCallStatus("connecting");
          createPeerConnection().then(() => {
            if (isDoctor) {
              console.log("Doctor initiating call after reconnection");
              createOffer();
            }
          });
          success("Reconnecting to call...");
        }
      } catch (err) {
        console.error("Reconnection attempt failed:", err);
        showError("Reconnection failed. Please reload the page.");
      }
    }, 2000);
  };

  // Session timer
  useEffect(() => {
    if (callStatus !== "connected") return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [callStatus]);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  const requestEndCall = () => setEndOpen(true);
  const confirmEndCall = () => {
    setEndOpen(false);
    endCall();
  };

  const remoteUserLabel = remoteName || (isDoctor ? "Patient" : "Specialist");
  const remoteRoleLabel = remoteTitle || (isDoctor ? "Patient" : "Specialist");

  const statusLabel =
    callStatus === "initializing"
      ? "Setting up"
      : callStatus === "connecting"
      ? "Connecting"
      : callStatus === "connected"
      ? "LIVE"
      : "Ended";
  const statusDot =
    callStatus === "connected"
      ? "bg-rose-500 animate-pulse"
      : callStatus === "connecting"
      ? "bg-amber-400"
      : callStatus === "ended"
      ? "bg-slate-400"
      : "bg-slate-400";

  return (
    <div className="relative h-screen w-full bg-[#0b1014] text-white overflow-hidden font-sans">
      {/* Ambient background */}
      <div aria-hidden className="absolute inset-0">
        <div className="absolute -top-32 -left-32 h-[600px] w-[600px] rounded-full bg-brand-700/30 blur-[120px]" />
        <div className="absolute -bottom-32 -right-20 h-[500px] w-[500px] rounded-full bg-indigo-600/25 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,.6) 1px, transparent 1px)",
            backgroundSize: "3px 3px",
          }}
        />
      </div>

      <style>{`@keyframes audioBar { 0%, 100% { transform: scaleY(.5); } 50% { transform: scaleY(1.4); } }`}</style>

      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-5 gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 rounded-full bg-white/5 backdrop-blur border border-white/10 pl-2.5 pr-3.5 h-9">
            <span className={cn("h-2 w-2 rounded-full", statusDot)} />
            <span className="text-[12px] font-medium tracking-wide">
              {statusLabel}
            </span>
            {callStatus === "connected" && (
              <>
                <span className="text-white/40 mx-1">·</span>
                <span className="text-[12px] tabular-nums text-white/70">
                  {mm}:{ss}
                </span>
              </>
            )}
          </div>
          <div className="hidden md:flex items-center gap-2 rounded-full bg-white/5 backdrop-blur border border-white/10 px-3 h-9 text-[12px] text-white/70">
            <Icon name="shield" size={13} className="text-emerald-400" />
            End-to-end encrypted · HIPAA secure
          </div>
        </div>
        <div className="flex items-center gap-2">
          {callStatus === "connecting" && (
            <button
              onClick={attemptReconnection}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 backdrop-blur border border-amber-400/30 px-3 h-9 text-[12px] text-amber-100 hover:bg-amber-500/25"
            >
              <Icon name="zap" size={13} />
              Retry connection
            </button>
          )}
          <div className="hidden md:flex items-center gap-2 rounded-full bg-white/5 backdrop-blur border border-white/10 px-3 h-9 text-[12px] text-white/70">
            <Icon name="signal" size={13} className="text-emerald-400" />
            {appointmentId ? `Appt ${appointmentId.substring(0, 8)}…` : "Secure room"}
          </div>
        </div>
      </header>

      {/* Media error banner */}
      {mediaError && callStatus !== "ended" && (
        <div className="relative z-10 mx-4 sm:mx-6 mb-2 rounded-2xl bg-rose-500/15 border border-rose-400/30 backdrop-blur px-4 py-2.5 text-[13px] text-rose-100">
          {mediaError}
        </div>
      )}

      {/* Main stage */}
      <main className="relative z-10 px-4 sm:px-6 pb-32 h-[calc(100%-72px)]">
        <div className="h-full flex gap-4">
          {/* Remote feed (large) */}
          <div className="relative flex-1 rounded-3xl overflow-hidden border border-white/10 shadow-float bg-gradient-to-br from-slate-800 via-slate-900 to-black">
            <div aria-hidden className="absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(13,148,136,0.35),transparent_55%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(99,102,241,0.28),transparent_55%)]" />
            </div>

            {/* Remote video element — srcObject set by WebRTC ontrack */}
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="absolute inset-0 w-full h-full object-cover bg-black/0"
            />

            {/* Connecting/initializing placeholder */}
            {callStatus !== "connected" && (
              <div className="absolute inset-0 grid place-items-center pointer-events-none">
                <div className="flex flex-col items-center gap-5">
                  <div className="relative">
                    <div className="absolute -inset-6 rounded-full bg-brand-400/30 blur-2xl animate-pulse" />
                    <Avatar
                      name={remoteUserLabel}
                      size={160}
                      className="relative ring-4 ring-white/10 shadow-2xl"
                    />
                  </div>
                  {callStatus === "connecting" && (
                    <div className="text-[13px] text-white/70 tracking-wide">
                      Connecting to {remoteUserLabel}…
                    </div>
                  )}
                  {callStatus === "ended" && (
                    <div className="flex flex-col items-center gap-3 pointer-events-auto">
                      <div className="text-[14px] text-white/80">
                        Session ended
                      </div>
                      <Button variant="primary" onClick={onEndCall}>
                        Return to dashboard
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Speaker overlay (only when connected) */}
            {callStatus === "connected" && (
              <div className="absolute left-5 bottom-5 right-5 flex items-end justify-between gap-3 z-10">
                <div className="rounded-2xl bg-black/40 backdrop-blur border border-white/10 px-4 py-2.5">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">
                    Speaking
                  </div>
                  <div className="text-[15px] font-semibold flex items-center gap-2">
                    {remoteUserLabel}
                    <Icon name="check" size={14} className="text-emerald-400" />
                  </div>
                  <div className="text-[11px] text-white/60">{remoteRoleLabel}</div>
                </div>
                <div className="rounded-full bg-black/40 backdrop-blur border border-white/10 px-3 h-8 inline-flex items-center gap-2 text-[11px] text-white/70">
                  <Icon name="mic" size={12} />
                  <div className="flex items-end gap-0.5 h-3">
                    {[3, 5, 4, 7, 4, 6, 3].map((v, i) => (
                      <div
                        key={i}
                        className="w-0.5 bg-emerald-400 rounded-full"
                        style={{
                          height: `${v * 2}px`,
                          animation: `audioBar 1.${i}s ease-in-out infinite`,
                          animationDelay: `${i * 0.08}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PIP — local self view; video element always rendered for srcObject */}
            <div className="absolute right-5 top-5 w-36 sm:w-44 lg:w-56 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-white/15 shadow-2xl bg-gradient-to-br from-slate-700 to-slate-900 z-10">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={cn(
                  "absolute inset-0 w-full h-full object-cover transition-opacity",
                  isVideoOff ? "opacity-0" : "opacity-100"
                )}
              />
              <div className="absolute inset-0 grid place-items-center">
                {isVideoOff && (
                  <div className="flex flex-col items-center gap-2 text-white/70">
                    <Icon name="videoOff" size={28} />
                    <div className="text-[11px]">Camera off</div>
                  </div>
                )}
              </div>
              <div className="absolute left-2 bottom-2 right-2 flex items-center justify-between pointer-events-none">
                <span className="rounded-md bg-black/50 backdrop-blur px-2 py-0.5 text-[10px] font-medium">
                  You
                </span>
                {isAudioMuted && (
                  <span className="rounded-md bg-rose-500/90 backdrop-blur px-1.5 py-0.5">
                    <Icon name="micOff" size={11} />
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Glassmorphic control bar */}
      {callStatus !== "ended" && (
        <div className="absolute left-0 right-0 bottom-6 z-20 grid place-items-center pointer-events-none px-4">
          <div className="pointer-events-auto flex items-center gap-2 px-3 py-2.5 rounded-[22px] bg-white/[0.06] backdrop-blur-2xl border border-white/15 shadow-[0_20px_60px_-12px_rgba(0,0,0,0.6)]">
            <ControlButton
              active={isAudioMuted}
              onClick={toggleAudio}
              label={isAudioMuted ? "Unmute" : "Mute"}
            >
              <Icon name={isAudioMuted ? "micOff" : "mic"} size={20} />
            </ControlButton>
            <ControlButton
              active={isVideoOff}
              onClick={toggleVideo}
              label={isVideoOff ? "Start video" : "Stop video"}
            >
              <Icon name={isVideoOff ? "videoOff" : "video"} size={20} />
            </ControlButton>
            <ControlButton
              onClick={() => setShowChatHint((v) => !v)}
              label="Messages"
            >
              <Icon name="chat" size={20} />
            </ControlButton>

            <div className="mx-1 h-8 w-px bg-white/15" />

            <button
              onClick={requestEndCall}
              className="inline-flex items-center gap-2 h-12 px-5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-[14px] shadow-[0_8px_24px_-6px_rgba(244,63,94,.6)] transition-all active:scale-95"
            >
              <Icon name="phoneOff" size={18} />
              End call
            </button>
          </div>
        </div>
      )}

      {showChatHint && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-30 fade-in pointer-events-auto">
          <div className="rounded-xl bg-slate-900/90 backdrop-blur border border-white/10 px-4 py-2.5 text-[13px] text-white/90 shadow-float flex items-center gap-2">
            <Icon name="message" size={14} className="text-brand-300" />
            Messaging is on the{" "}
            <a
              href="/chat"
              className="underline underline-offset-2 hover:text-white"
            >
              Chat
            </a>{" "}
            page
            <button
              onClick={() => setShowChatHint(false)}
              className="ml-1 text-white/40 hover:text-white"
              aria-label="Dismiss"
            >
              <Icon name="x" size={12} />
            </button>
          </div>
        </div>
      )}

      <Dialog
        open={endOpen}
        onClose={() => setEndOpen(false)}
        title="End this session?"
      >
        <p className="text-[14px] text-slate-600">
          {remoteUserLabel} will be notified that the session has ended. You can
          review the recap on your dashboard.
        </p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={() => setEndOpen(false)}>
            Keep talking
          </Button>
          <Button variant="destructive" onClick={confirmEndCall}>
            <Icon name="phoneOff" size={16} /> End session
          </Button>
        </div>
      </Dialog>
    </div>
  );
};

function ControlButton({ children, onClick, active, label }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "relative h-12 w-12 grid place-items-center rounded-2xl transition-all active:scale-95",
        active
          ? "bg-white text-slate-900 shadow-md"
          : "bg-white/10 hover:bg-white/15 text-white border border-white/10"
      )}
    >
      {children}
    </button>
  );
}

export default VideoCall;
