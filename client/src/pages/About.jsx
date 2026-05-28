import { Link } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";

const VALUES = [
  { icon: "heart", title: "Empathy", body: "Care without judgement, on your terms." },
  { icon: "shield", title: "Privacy", body: "Encrypted sessions and confidential records." },
  { icon: "sparkles", title: "Quality", body: "Verified, licensed mental health professionals." },
  { icon: "globe", title: "Access", body: "Care that meets you wherever you are." },
];

const About = () => {
  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 fade-in">
        <Badge variant="brand">
          <Icon name="leaf" size={11} /> About Soul Society
        </Badge>
        <h1 className="mt-4 font-display text-[44px] sm:text-[52px] leading-[1.05] tracking-tight text-slate-900">
          Mental healthcare that meets you where you are.
        </h1>
        <p className="mt-5 text-[16px] text-slate-600 max-w-2xl leading-relaxed">
          Soul Society connects you with verified mental health professionals
          through a secure, modern platform. We believe seeking support should
          feel as natural as any other kind of care &mdash; private, dignified,
          and built around your life.
        </p>

        <section className="mt-16">
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
            Mission
          </div>
          <h2 className="mt-2 font-display text-[28px] tracking-tight text-slate-900">
            Lowering the barriers to mental health support
          </h2>
          <p className="mt-3 text-[15px] text-slate-600 max-w-2xl leading-relaxed">
            We pair people with the right specialist for what they're going
            through, and give clinicians the tools to deliver thoughtful care at
            a distance. No clipboards. No waiting rooms. Just space to be heard.
          </p>
        </section>

        <section className="mt-12">
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 mb-4">
            What we stand for
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {VALUES.map((v) => (
              <Card key={v.title} className="p-5">
                <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-700 grid place-items-center mb-3">
                  <Icon name={v.icon} size={18} />
                </div>
                <div className="text-[15px] font-semibold text-slate-900">
                  {v.title}
                </div>
                <p className="mt-1 text-[13px] text-slate-500 leading-relaxed">
                  {v.body}
                </p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <Card className="p-8 bg-gradient-to-br from-brand-50 to-white border-brand-100">
            <div className="flex items-start gap-4">
              <div className="h-11 w-11 rounded-2xl bg-brand-600 text-white grid place-items-center shrink-0">
                <Icon name="sparkles" size={20} />
              </div>
              <div>
                <h3 className="font-display text-[22px] tracking-tight text-slate-900">
                  Ready to start?
                </h3>
                <p className="mt-1 text-[14px] text-slate-600">
                  Match with a specialist in minutes &mdash; or just take a
                  weekly check-in to see how you're doing.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link to="/signup">
                    <Button variant="primary">
                      <Icon name="sparkles" size={15} />
                      Create an account
                    </Button>
                  </Link>
                  <Link to="/doctors">
                    <Button variant="outline">Browse specialists</Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
};

export default About;
