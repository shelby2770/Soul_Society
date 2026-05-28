import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Icon } from "../components/ui/Icon";

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 fade-in">
      <div className="text-center max-w-md">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-brand-50 text-brand-700 grid place-items-center mb-5 shadow-soft">
          <Icon name="search" size={22} />
        </div>
        <div className="text-[12px] uppercase tracking-[0.18em] text-slate-400">
          404
        </div>
        <h1 className="mt-2 font-display text-[40px] tracking-tight text-slate-900">
          We can't find that page
        </h1>
        <p className="mt-3 text-[15px] text-slate-500">
          The page may have moved or the link could be out of date. Let's get
          you back to your care space.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2">
          <Link to="/">
            <Button variant="primary">
              <Icon name="arrow" size={15} className="rotate-180" />
              Back home
            </Button>
          </Link>
          <Link to="/contact">
            <Button variant="outline">Contact support</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
