"use client";
import { Brand } from "./brand";

import { useState, useRef } from "react";
import { useModalFocus } from "./useModalFocus";
export function Header() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useModalFocus(open, menuRef, () => setOpen(false));
  return (
    <header className="header-area-3">
      <div className="header-main">
        <div className="page-container rr-container-1900">
          <div className="header-area-3__inner">
            <div className="header__logo">
              <a href="#home" aria-label="Home">
                <Brand/>
              </a>
            </div>
            <div className="header__btn">
              <a href="#login" className="rr-btn">
                <span className="btn-wrap">
                  <span className="text-one">{"Login"}</span>
                  <span className="text-two">{"Login"}</span>
                </span>
              </a>
            </div>
            <div className="header__navicon">
              <button
                className="side-toggle"
                id="side-toggle"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-expanded={open}
              >
                <span className="grid grid-cols-3 gap-[4px] mx-auto w-[22px]">
                  {Array.from({ length: 9 }, (_, i) => (
                    <span
                      className="h-[4px] w-[4px] rounded-full bg-[#111]"
                      key={i}
                    />
                  ))}
                </span>
              </button>
              {open && (
                <aside className="fix">
                  <div
                    className="side-info offcanvas-3 info-open"
                    ref={menuRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Navigation menu"
                  >
                    <div
                      className="side-info-content"
                      onClick={(event) => {
                        if ((event.target as HTMLElement).closest("a"))
                          setOpen(false);
                      }}
                    >
                      <button
                        id="side-info-4-close"
                        className="side-info-close"
                        onClick={() => setOpen(false)}
                      >
                        {" Close "}
                        <span>
                          <span aria-hidden="true">×</span>
                        </span>
                      </button>
                      <div className="offset-widget offset-header">
                        <div className="offset-logo">
                          <a href="#home" aria-label="Home">
                            <Brand/>
                          </a>
                        </div>
                        <h6>
                          {"We are an award winning "}
                          <br />
                          {" creative agency"}
                        </h6>
                        <span className="date">{"Estab: 2017"}</span>
                      </div>
                      <div className="mobile-menu d-flex d-xl-none ">
                        <nav aria-label="Mobile navigation">
                          <ul className="nav-list">
                            <li>
                              <a href="#home">{"Home"}</a>
                            </li>
                            <li>
                              <a href="#services">{"What we do"}</a>
                            </li>
                            <li>
                              <a href="#portfolio">{"Works"}</a>
                            </li>
                            <li>
                              <a href="#about">{"Company"}</a>
                            </li>
                            <li>
                              <a href="#team">{"Team"}</a>
                            </li>
                            <li>
                              <a href="#testimonials">{"Feedback"}</a>
                            </li>
                            <li>
                              <a href="#contact">{"Contacts"}</a>
                            </li>
                          </ul>
                        </nav>
                      </div>
                      <div className="offset-widget-box d-none d-xl-grid">
                        <div className="contact-meta">
                          <div className="contact-item">
                            <h6 className="title">{"Social Media"}</h6>
                            <ul className="socail-media">
                              <li>
                                <a href="https://www.facebook.com/">
                                  {"Facebook"}
                                </a>
                              </li>
                              <li>
                                <a href="https://x.com/?lang=en">{"Twitter"}</a>
                              </li>
                              <li>
                                <a href="https://www.linkedin.com/">
                                  {"LinkedIn"}
                                </a>
                              </li>
                              <li>
                                <a href="https://www.behance.net/">
                                  {"Behance"}
                                </a>
                              </li>
                              <li>
                                <a href="https://dribbble.com/">{"Dribbble"}</a>
                              </li>
                              <li>
                                <a href="https://www.instagram.com/">
                                  {"Instagram"}
                                </a>
                              </li>
                              <li>
                                <a href="https://www.youtube.com/">
                                  {"YouTube"}
                                </a>
                              </li>
                            </ul>
                          </div>
                          <div className="contact-item">
                            <h6 className="title">{"Menu"}</h6>
                            <ul className="nav-list">
                              <li>
                                <a href="#home">{"Home"}</a>
                              </li>
                              <li>
                                <a href="#services">{"What we do"}</a>
                              </li>
                              <li>
                                <a href="#portfolio" data-detail="work">
                                  {"Works"}
                                </a>
                              </li>
                              <li>
                                <a href="#about">{"Company"}</a>
                              </li>
                              <li>
                                <a href="#portfolio">{"Element"}</a>
                              </li>
                              <li>
                                <a href="#testimonials" data-detail="blog">
                                  {"Blog"}
                                </a>
                              </li>
                              <li>
                                <a href="#contact">{"Contacts"}</a>
                              </li>
                            </ul>
                          </div>
                        </div>
                        <div className="contact-info">
                          <div className="contact-info-item">
                            <h6 className="title">{"Drop a line"}</h6>
                            <a href="mailto:info@ravextheme.com">
                              {"info@ravextheme.com"}
                            </a>
                          </div>
                          <div className="contact-info-item">
                            <h6 className="title">{"Office"}</h6>
                            <h5 className="location">
                              {"1772 Street Charleston, "}
                              <br />
                              {" Sarbia"}
                            </h5>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </aside>
              )}
              {open && (
                <div
                  className="offcanvas-overlay overlay-open"
                  onClick={() => setOpen(false)}
                ></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
