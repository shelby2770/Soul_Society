import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { API_URL } from "../utils/api";
import questions from "../assets/question";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";
import { ProgressRing } from "../components/ui/ProgressRing";
import { cn } from "../lib/utils";

const URGENCY_BADGE = {
  immediate: { variant: "rose", label: "Urgent" },
  high: { variant: "rose", label: "High priority" },
  medium: { variant: "amber", label: "Recommended" },
  low: { variant: "brand", label: "Suggested" },
  none: { variant: "success", label: "Looking good" },
};

const Survey = () => {
  const { user, userData } = useAuth();
  const { error: showError } = useToast();
  const navigate = useNavigate();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState(Array(questions.length).fill(null));
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [recommendation, setRecommendation] = useState("");
  const [loading, setLoading] = useState(false);
  const [surveyResult, setSurveyResult] = useState(null);
  const [error, setError] = useState(null);

  const handleAnswerSelect = (score, index) => {
    setSelectedOption(index);
    const updatedAnswers = [...answers];
    updatedAnswers[currentQuestion] = {
      score,
      category: questions[currentQuestion].category,
      question: questions[currentQuestion].question,
      answer: questions[currentQuestion].options[index],
    };
    setAnswers(updatedAnswers);
  };

  const handleNext = () => {
    if (answers[currentQuestion] === null) {
      showError("Please select an answer before proceeding.");
      return;
    }
    if (currentQuestion < questions.length - 1) {
      setSelectedOption(null);
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setSelectedOption(
        answers[currentQuestion - 1]
          ? questions[currentQuestion - 1].options.indexOf(
              answers[currentQuestion - 1].answer
            )
          : null
      );
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateCategoryScores = (answersArray) => {
    const categories = {};
    answersArray.forEach((answer) => {
      if (answer && answer.category) {
        if (!categories[answer.category]) {
          categories[answer.category] = {
            scores: [],
            total: 0,
            average: 0,
            count: 0,
          };
        }
        categories[answer.category].scores.push(answer.score);
        categories[answer.category].total += answer.score;
        categories[answer.category].count += 1;
      }
    });
    Object.keys(categories).forEach((category) => {
      categories[category].average =
        categories[category].total / categories[category].count;
    });
    return categories;
  };

  const getRecommendation = (totalScore, categoryScores) => {
    if (categoryScores.crisis && categoryScores.crisis.average > 3) {
      return {
        text: "Please seek immediate help from a Psychiatrist.",
        type: "psychiatrist",
        urgency: "immediate",
        score: totalScore,
        severityLevel: "severe",
      };
    }
    const hasHighAnxiety =
      categoryScores.anxiety && categoryScores.anxiety.average > 3.5;
    const hasDepression =
      categoryScores.mood && categoryScores.mood.average > 3.5;

    if (totalScore > 50 || (hasHighAnxiety && hasDepression)) {
      return {
        text: "You need a Psychiatrist for professional evaluation and possible medication.",
        type: "psychiatrist",
        urgency: "high",
        score: totalScore,
        severityLevel: "moderate-severe",
      };
    } else if (totalScore > 40 || hasDepression) {
      return {
        text: "You need a Psychologist for therapy and counseling.",
        type: "psychologist",
        urgency: "medium",
        score: totalScore,
        severityLevel: "moderate",
      };
    } else if (totalScore > 30 || hasHighAnxiety) {
      return {
        text: "You would benefit from seeing a Counselor.",
        type: "counselor",
        urgency: "low",
        score: totalScore,
        severityLevel: "mild-moderate",
      };
    } else if (totalScore > 20) {
      return {
        text: "You may benefit from speaking with a Therapist.",
        type: "therapist",
        urgency: "low",
        score: totalScore,
        severityLevel: "mild",
      };
    } else {
      return {
        text: "Your mental health appears to be in good condition. Continue with self-care practices.",
        type: "none",
        urgency: "none",
        score: totalScore,
        severityLevel: "normal",
      };
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      if (answers.includes(null)) {
        showError("Please answer all questions before submitting.");
        setLoading(false);
        return;
      }

      const totalScore = answers.reduce((sum, answer) => sum + answer.score, 0);
      const categoryScores = calculateCategoryScores(answers);
      const result = getRecommendation(totalScore, categoryScores);

      setRecommendation(result.text);

      const surveyData = {
        userId: userData?._id || user?.uid,
        score: totalScore,
        answers: answers,
        categoryScores,
        recommendation: result,
        completedAt: new Date().toISOString(),
      };

      setSurveyResult(surveyData);

      if (userData?._id || user?.uid) {
        try {
          const response = await axios.post(
            `${API_URL}/api/surveys`,
            surveyData,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
            }
          );
          console.log("Survey saved to backend:", response.data);
        } catch (err) {
          console.error("Error saving survey:", err);
        }
      }

      setSubmitted(true);
    } catch (err) {
      console.error("Error processing survey:", err);
      setError("There was a problem processing your survey. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const goBackToDashboard = () => {
    if (surveyResult) {
      localStorage.setItem("lastSurveyScore", surveyResult.score);
      localStorage.setItem(
        "lastSurveyRecommendation",
        JSON.stringify(surveyResult.recommendation)
      );
    }
    navigate("/");
  };

  const progressPercentage = ((currentQuestion + 1) / questions.length) * 100;
  const currentAnswered = answers[currentQuestion] !== null;
  const isLast = currentQuestion === questions.length - 1;

  if (submitted) {
    const urgencyMeta =
      URGENCY_BADGE[surveyResult?.recommendation?.urgency] ||
      URGENCY_BADGE.none;
    return (
      <div className="min-h-full bg-slate-50">
        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 fade-in">
          <Card className="p-6 sm:p-8">
            {error ? (
              <div className="rounded-xl bg-rose-50 border border-rose-100 p-5 text-center">
                <div className="mx-auto h-11 w-11 rounded-xl bg-rose-100 text-rose-600 grid place-items-center mb-3">
                  <Icon name="x" size={18} />
                </div>
                <h2 className="text-[18px] font-semibold text-slate-900">
                  We couldn't process your survey
                </h2>
                <p className="mt-1 text-[13px] text-slate-600">{error}</p>
              </div>
            ) : surveyResult ? (
              <>
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  <ProgressRing
                    value={Math.min(100, surveyResult.score)}
                    size={140}
                    stroke={10}
                    label="Score"
                  />
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <Badge variant={urgencyMeta.variant}>
                      <Icon name="sparkles" size={11} />
                      {urgencyMeta.label}
                    </Badge>
                    <h1 className="mt-3 font-display text-[28px] tracking-tight text-slate-900">
                      Your assessment is complete
                    </h1>
                    <p className="mt-2 text-[14px] text-slate-500 capitalize">
                      Severity: {surveyResult.recommendation.severityLevel}
                    </p>
                  </div>
                </div>

                <Card className="mt-6 p-5 bg-brand-50 border-brand-100">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-brand-700">
                    Recommendation
                  </div>
                  <p className="mt-1.5 text-[15px] text-slate-900">
                    {recommendation}
                  </p>
                  {surveyResult.recommendation.urgency === "immediate" && (
                    <p className="mt-3 text-[13px] text-rose-700 font-medium">
                      Please seek help immediately. This is urgent.
                    </p>
                  )}
                </Card>

                <section className="mt-6">
                  <h3 className="text-[15px] font-semibold text-slate-900 mb-3">
                    Category breakdown
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(surveyResult.categoryScores).map(
                      ([category, data]) => {
                        const pct = (data.average / 5) * 100;
                        const tone =
                          data.average < 2.0
                            ? "bg-emerald-500"
                            : data.average < 3.5
                            ? "bg-amber-500"
                            : "bg-rose-500";
                        return (
                          <div key={category}>
                            <div className="flex items-center justify-between text-[12px] mb-1">
                              <span className="text-slate-700 capitalize">
                                {category}
                              </span>
                              <span className="text-slate-400 tabular-nums">
                                {data.average.toFixed(1)} / 5
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={cn("h-full rounded-full transition-all", tone)}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </section>

                <section className="mt-6 pt-6 border-t border-slate-100">
                  <h3 className="text-[15px] font-semibold text-slate-900 mb-3">
                    Next steps
                  </h3>
                  <ul className="space-y-2 text-[13px] text-slate-600">
                    <li className="flex items-start gap-2">
                      <Icon
                        name="check"
                        size={14}
                        className="text-brand-600 mt-0.5"
                      />
                      Your results are saved to your profile.
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon
                        name="check"
                        size={14}
                        className="text-brand-600 mt-0.5"
                      />
                      Matched specialists are now on your dashboard.
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon
                        name="check"
                        size={14}
                        className="text-brand-600 mt-0.5"
                      />
                      You can book an appointment with a recommended clinician.
                    </li>
                  </ul>
                </section>
              </>
            ) : (
              <p className="text-center text-slate-500">
                Processing your results…
              </p>
            )}

            <div className="mt-8 flex justify-center">
              <Button variant="primary" onClick={goBackToDashboard}>
                Return to dashboard
                <Icon name="arrow" size={15} />
              </Button>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  const q = questions[currentQuestion];

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 fade-in">
        <div className="text-center mb-6">
          <Badge variant="brand" className="mx-auto">
            <Icon name="brain" size={11} /> Weekly check-in
          </Badge>
          <h1 className="mt-4 font-display text-[36px] sm:text-[42px] tracking-tight text-slate-900">
            Mental health assessment
          </h1>
          <p className="mt-2 text-[14px] text-slate-500">
            15 short questions · ~3 minutes · your answers stay private
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          {/* Progress */}
          <div className="flex items-center justify-between text-[12px] text-slate-500 mb-2">
            <span>
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="tabular-nums">
              {Math.round(progressPercentage)}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-brand-600 rounded-full transition-all"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          {/* Question */}
          <div className="mt-7">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
              {q.category}
            </div>
            <h2 className="mt-1 text-[20px] sm:text-[22px] font-semibold text-slate-900 leading-snug">
              {q.question}
            </h2>

            <div className="mt-5 space-y-2">
              {q.options.map((option, index) => {
                const selected = selectedOption === index;
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleAnswerSelect(q.scores[index], index)}
                    className={cn(
                      "w-full text-left rounded-xl border px-4 py-3.5 transition-all flex items-center gap-3",
                      selected
                        ? "border-brand-600 bg-brand-50 text-brand-900 shadow-[0_0_0_3px_rgba(13,148,136,0.08)]"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    )}
                  >
                    <span
                      className={cn(
                        "h-5 w-5 rounded-full border-2 grid place-items-center shrink-0 transition-colors",
                        selected
                          ? "border-brand-600 bg-brand-600"
                          : "border-slate-300"
                      )}
                    >
                      {selected && (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      )}
                    </span>
                    <span className="text-[14px]">{option}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-7 flex items-center justify-between gap-3 flex-wrap">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
            >
              <Icon name="arrow" size={14} className="rotate-180" />
              Previous
            </Button>

            {isLast ? (
              <Button
                variant="primary"
                onClick={handleSubmit}
                disabled={loading || !currentAnswered}
              >
                {loading ? (
                  <>
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Processing…
                  </>
                ) : (
                  <>
                    Submit
                    <Icon name="check" size={15} />
                  </>
                )}
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleNext}
                disabled={!currentAnswered}
              >
                Next
                <Icon name="arrow" size={15} />
              </Button>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
};

export default Survey;
