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
                          {"Your professional "}
                          <br />
                          {" healthcare workspace"}
                        </h6>
                        <span className="date">{"Clinical preview"}</span>
                      </div>
                      <div className="mobile-menu d-flex d-xl-none ">
                        <nav aria-label="Mobile navigation">
                          <ul className="nav-list">
                            <li>
                              <a href="#home">{"Home"}</a>
                            </li>
                            <li>
                              <a href="#services">{"Capabilities"}</a>
                            </li>
                            <li>
                              <a href="#portfolio">{"Templates"}</a>
                            </li>
                            <li>
                              <a href="#about">{"About Prescribe"}</a>
                            </li>
                            <li>
                              <a href="#team">{"Practice settings"}</a>
                            </li>
                            <li>
                              <a href="#testimonials">{"Clinical workflows"}</a>
                            </li>
                            <li>
                              <a href="#contact">{"Launch updates"}</a>
                            </li>
                          </ul>
                        </nav>
                      </div>
                      <div className="offset-widget-box d-none d-xl-grid">
                        <div className="contact-meta">
                          <div className="contact-item">
                            <h6 className="title">{"Your workspace"}</h6>
                            <ul className="socail-media">
                              <li>
                                <a href="#about">
                                  {"Overview"}
                                </a>
                              </li>
                              <li>
                                <a href="#services">{"Clinical tools"}</a>
                              </li>
                              <li>
                                <a href="#team">
                                  {"Practice settings"}
                                </a>
                              </li>
                              <li>
                                <a href="#portfolio">
                                  {"Templates"}
                                </a>
                              </li>
                              <li>
                                <a href="#portfolio">{"Document design"}</a>
                              </li>
                              <li>
                                <a href="#testimonials">
                                  {"Care scenarios"}
                                </a>
                              </li>
                              <li>
                                <a href="#clients">
                                  {"Connected care"}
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
                                <a href="#services">{"Capabilities"}</a>
                              </li>
                              <li>
                                <a href="#portfolio" data-detail="work">
                                  {"Templates"}
                                </a>
                              </li>
                              <li>
                                <a href="#about">{"About Prescribe"}</a>
                              </li>
                              <li>
                                <a href="#portfolio">{"Document design"}</a>
                              </li>
                              <li>
                                <a href="#testimonials" data-detail="blog">
                                  {"Care scenarios"}
                                </a>
                              </li>
                              <li>
                                <a href="#contact">{"Launch updates"}</a>
                              </li>
                            </ul>
                          </div>
                        </div>
                        <div className="contact-info">
                          <div className="contact-info-item">
                            <h6 className="title">{"Stay connected"}</h6>
                            <a href="#contact">
                              {"Get clinician updates"}
                            </a>
                          </div>
                          <div className="contact-info-item">
                            <h6 className="title">{"Our focus"}</h6>
                            <h5 className="location">
                              {"Professional healthcare, "}
                              <br />
                              {" Bangladesh first"}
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
