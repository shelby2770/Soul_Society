import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-display text-2xl text-slate-900 mb-2">
              Soul Society
            </h3>
            <p className="text-sm text-slate-500">
              Healing minds, empowering souls.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-3">
              Quick links
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-slate-500 hover:text-brand-700 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-slate-500 hover:text-brand-700 transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/doctors"
                  className="text-slate-500 hover:text-brand-700 transition-colors"
                >
                  Find a doctor
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-slate-500 hover:text-brand-700 transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-3">
              Contact
            </h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>info@soulsociety.com</li>
              <li>(555) 123-4567</li>
              <li>Soul Street 123</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-3">
              Follow us
            </h4>
            <div className="flex gap-4 text-sm">
              <a
                href="#"
                className="text-slate-500 hover:text-brand-700 transition-colors"
                aria-label="Twitter"
              >
                Twitter
              </a>
              <a
                href="#"
                className="text-slate-500 hover:text-brand-700 transition-colors"
                aria-label="Facebook"
              >
                Facebook
              </a>
              <a
                href="#"
                className="text-slate-500 hover:text-brand-700 transition-colors"
                aria-label="Instagram"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-10 pt-6 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Soul Society. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
