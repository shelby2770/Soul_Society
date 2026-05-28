import { useState } from "react";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";
import { useToast } from "../contexts/ToastContext";

const CONTACT_BLURBS = [
  { icon: "message", label: "Email", value: "hello@soulsociety.com" },
  { icon: "clock", label: "Hours", value: "Mon–Fri, 9am–6pm" },
  { icon: "pin", label: "HQ", value: "Soul Street 123" },
];

const Contact = () => {
  const { success } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    success("Thanks — we'll be in touch soon.");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 fade-in">
        <Badge variant="brand">
          <Icon name="message" size={11} /> Get in touch
        </Badge>
        <h1 className="mt-4 font-display text-[40px] sm:text-[48px] leading-[1.05] tracking-tight text-slate-900">
          Say hello. We're here to help.
        </h1>
        <p className="mt-4 text-[15px] text-slate-600 max-w-xl">
          Whether you need help getting started, want to partner with us, or
          have feedback about your experience, we read every message.
        </p>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="block text-[12px] font-medium text-slate-600 mb-1.5"
                >
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  placeholder="Your name"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="block text-[12px] font-medium text-slate-600 mb-1.5"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="message"
                  className="block text-[12px] font-medium text-slate-600 mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
                  placeholder="How can we help?"
                  required
                />
              </div>
              <Button type="submit" variant="primary" className="w-full">
                <Icon name="send" size={15} />
                Send message
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            {CONTACT_BLURBS.map((b) => (
              <Card key={b.label} className="p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-700 grid place-items-center">
                  <Icon name={b.icon} size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    {b.label}
                  </div>
                  <div className="text-[13px] font-medium text-slate-900 truncate">
                    {b.value}
                  </div>
                </div>
              </Card>
            ))}
            <Card className="p-5 bg-slate-900 text-white border-slate-800">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-white/10 grid place-items-center">
                  <Icon name="shield" size={16} />
                </div>
                <div>
                  <div className="text-[13px] font-medium">Need urgent support?</div>
                  <p className="mt-1 text-[12px] text-white/70 leading-relaxed">
                    If you're in crisis, please contact your local emergency
                    services or a crisis line right away.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Contact;
