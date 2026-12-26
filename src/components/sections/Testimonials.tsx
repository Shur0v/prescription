import { Carousel } from "../Carousel";
export function Testimonials() {
  return (
    <section className="testimonial-area-3 rr-bg-primary" id="testimonials">
      <div className="page-container rr-container-1900">
        <div className="testimonial-area-3-inner">
          <div
            className="testimonial-3-content-wrapper fade-anim"
            data-direction="left"
          >
            <div className="testimonial-3-content">
              <div className="section-title-wrapper">
                <div className="subtitle-wrapper">
                  <span className="section-subtitle">{"Clinical workflows"}</span>
                </div>
              </div>
              <div className="circle-text">
                <img
                  className="text show-light"
                  src="/images/original/shape-s-3.webp"
                  alt=""
                />
                <img className="shape" src="/images/original/shape-s-2.webp" alt="" />
              </div>
              <div className="rating-box">
                <span className="rating">
                  {"4"}
                  <span className="icon">
                    <span aria-hidden="true">★</span>
                  </span>
                </span>
                <p className="text">
                  {"Example "}
                  <span>{"workflows"}</span>
                  <br />
                  {" · illustrative artwork"}
                </p>
              </div>
            </div>
            <div className="testimonial-3-nav">
              <button
                className="testimonial-3-button testimonial-3-button-prev"
                type="button"
                aria-label="Previous clinical scenario"
              >
                <svg
                  width="15"
                  height="28"
                  viewBox="0 0 15 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7.12373 14.0049C8.50268 14.7839 9.75646 15.7709 10.8398 16.9335C12.2274 18.4226 13.3082 20.1705 14.0204 22.0774C14.7325 23.9842 15.0718 25.9658 15 28L11 28C11.0543 26.4619 11.0173 24.8418 10.4788 23.4C9.94038 21.9583 9.12321 20.6367 8.07399 19.5107C7.02478 18.3848 5.76406 17.4765 4.36383 16.8378C2.9636 16.1991 1.53808 16.0543 -5.24537e-07 16L0.023241 14.0049L-6.98955e-07 12.0098C1.53808 11.9555 2.9636 11.8107 4.36383 11.172C5.76406 10.5332 7.02478 9.62497 8.07399 8.49902C9.12321 7.37307 9.94038 6.05148 10.4788 4.60972C11.0173 3.16796 11.0543 1.54784 11 0.00976514L15 0.00976497C15.0718 2.04399 14.7325 4.02555 14.0204 5.9324C13.3082 7.83923 12.2274 9.58713 10.8398 11.0763C9.75646 12.2388 8.50268 13.2259 7.12373 14.0049Z"
                    fill="#111111"
                  ></path>
                </svg>
              </button>
              <button
                className="testimonial-3-button testimonial-3-button-next"
                type="button"
                aria-label="Next clinical scenario"
              >
                <svg
                  width="15"
                  height="28"
                  viewBox="0 0 15 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7.87627 14.0049C6.49732 14.7839 5.24354 15.7709 4.16024 16.9335C2.77257 18.4226 1.6918 20.1705 0.979641 22.0774C0.26748 23.9842 -0.0717649 25.9658 0 28L4 28C3.94574 26.4619 3.98269 24.8418 4.52116 23.4C5.05962 21.9583 5.87679 20.6367 6.92601 19.5107C7.97522 18.3848 9.23594 17.4765 10.6362 16.8378C12.0364 16.1991 13.4619 16.0543 15 16L14.9768 14.0049L15 12.0098C13.4619 11.9555 12.0364 11.8107 10.6362 11.172C9.23594 10.5332 7.97522 9.62497 6.92601 8.49902C5.87679 7.37307 5.05962 6.05148 4.52116 4.60972C3.98269 3.16796 3.94574 1.54784 4 0.00976514L1.22349e-06 0.00976497C-0.0717638 2.04399 0.267481 4.02555 0.979642 5.9324C1.6918 7.83923 2.77257 9.58713 4.16024 11.0763C5.24354 12.2388 6.49732 13.2259 7.87627 14.0049Z"
                    fill="#111111"
                  ></path>
                </svg>
              </button>
            </div>
          </div>
          <div
            className="testimonial-3-wrapper-box fade-anim"
            data-direction="right"
          >
            <div className="slider-wrapper">
              <Carousel kind="testimonial">
                <div className="testimonial-3-item">
                  <div className="icon">
                    <img
                      className="quote-icon show-light"
                      src="/images/original/icon-s-13.webp"
                      alt=""
                    />
                  </div>
                  <div className="content">
                    <div className="text-wrapper">
                      <p className="text">
                        {
                          "Start a consultation with the patient's profile and review the recorded history. Write a structured prescription with dosage, duration and instructions, then prepare a clear PDF for the patient. Save the document in your searchable library."
                        }
                      </p>
                    </div>
                    <div className="author">
                      <div className="meta">
                        <h3 className="name">{"A routine visit"}</h3>
                        <span className="post">{"Example · prescribing"}</span>
                      </div>
                      <div className="brand">
                        <img
                          className="show-light"
                          src="/images/original/brand-s-1.webp"
                          alt=""
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="testimonial-3-item">
                  <div className="icon">
                    <img
                      className="quote-icon show-light"
                      src="/images/original/icon-s-13.webp"
                      alt=""
                    />
                  </div>
                  <div className="content">
                    <div className="text-wrapper">
                      <p className="text">
                        {
                          "For a patient returning to your practice, bring their recorded information together. Refer to previous prescriptions and observations, note new clinical findings, and plan the next follow-up from the same workspace."
                        }
                      </p>
                    </div>
                    <div className="author">
                      <div className="meta">
                        <h3 className="name">{"A return visit"}</h3>
                        <span className="post">{"Example · patient history"}</span>
                      </div>
                      <div className="brand">
                        <img
                          className="show-light"
                          src="/images/original/brand-s-1.webp"
                          alt=""
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="testimonial-3-item">
                  <div className="icon">
                    <img
                      className="quote-icon show-light"
                      src="/images/original/icon-s-13.webp"
                      alt=""
                    />
                  </div>
                  <div className="content">
                    <div className="text-wrapper">
                      <p className="text">
                        {
                          "Personalize a prescription with your professional name, practice details and preferred layout. Preview it as you write, then save or print a document that reflects your medical practice."
                        }
                      </p>
                    </div>
                    <div className="author">
                      <div className="meta">
                        <h3 className="name">{"Your own document"}</h3>
                        <span className="post">{"Example · document design"}</span>
                      </div>
                      <div className="brand">
                        <img
                          className="show-light"
                          src="/images/original/brand-s-1.webp"
                          alt=""
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="testimonial-3-item">
                  <div className="icon">
                    <img
                      className="quote-icon show-light"
                      src="/images/original/icon-s-13.webp"
                      alt=""
                    />
                  </div>
                  <div className="content">
                    <div className="text-wrapper">
                      <p className="text">
                        {
                          "Plan consultations across approved practice locations and keep appointments, clinic queues and follow-up tasks organized. As verified clinician access and BloodNet delivery roll out, patients can receive prescriptions in their private profiles."
                        }
                      </p>
                    </div>
                    <div className="author">
                      <div className="meta">
                        <h3 className="name">{"A connected clinic"}</h3>
                        <span className="post">{"Example · planned connected care"}</span>
                      </div>
                      <div className="brand">
                        <img
                          className="show-light"
                          src="/images/original/brand-s-1.webp"
                          alt=""
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Carousel>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
