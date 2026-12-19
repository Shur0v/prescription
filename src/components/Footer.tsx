"use client";
import { Brand } from "./brand";
import { Newsletter } from "./Newsletter";
export function Footer() {
  return (
    <footer className="footer-area-3 rr-bg-primary" id="contact">
      <div className="page-container rr-container-1900">
        <div className="footer-3-area-inner">
          <div className="footer-3-link-box">
            <div className="footer-3-logo">
              <a href="#home" aria-label="Home">
                <Brand/>
              </a>
            </div>
            <ul className="footer-3-social ls-none">
              <li>
                <a href="https://www.facebook.com/">{"Facebook"}</a>
              </li>
              <li>
                <a href="https://x.com/?lang=en">{"Twitter"}</a>
              </li>
              <li>
                <a href="https://dribbble.com/">{"Dribbble"}</a>
              </li>
              <li>
                <a href="https://www.linkedin.com/">{"LinkedIn"}</a>
              </li>
              <li>
                <a href="https://www.instagram.com/">{"Instagram"}</a>
              </li>
            </ul>
          </div>
          <div className="footer-3-newsletter-box">
            <div className="footer-3-subscription-text">
              <div className="text-wrapper">
                <p className="text">
                  {"Subscribe our newsletter "}
                  <br />
                  {" and daily updates "}
                </p>
              </div>
            </div>
            <Newsletter />
          </div>
        </div>
      </div>
    </footer>
  );
}
