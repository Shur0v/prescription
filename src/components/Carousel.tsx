"use client";
import { Children, type ReactNode } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard, Navigation } from "swiper/modules";

export function Carousel({
  kind,
  children,
}: {
  kind: "portfolio" | "testimonial";
  children: ReactNode;
}) {
  const prefix = `${kind}-3`;
  const slides = Children.toArray(children);
  const loopSlides = kind === "testimonial" ? [...slides, ...slides] : slides;
  return (
    <Swiper
      className={`${prefix}-active`}
      modules={[A11y, Autoplay, Keyboard, Navigation]}
      slidesPerView={1}
      speed={2000}
      loop
      spaceBetween={5}
      autoplay={
        kind === "portfolio"
          ? { delay: 3000, pauseOnMouseEnter: true, disableOnInteraction: true }
          : false
      }
      breakpoints={
        kind === "portfolio"
          ? { 576: { slidesPerView: 2, slidesPerGroup: 2 } }
          : { 992: { slidesPerView: 2 }, 1201: { slidesPerView: 3 } }
      }
      keyboard={{ enabled: true, onlyInViewport: true }}
      navigation={{
        prevEl: `.${prefix}-button-prev`,
        nextEl: `.${prefix}-button-next`,
      }}
      a11y={{
        prevSlideMessage: `Previous ${kind === "portfolio" ? "design example" : "clinical scenario"}`,
        nextSlideMessage: `Next ${kind === "portfolio" ? "design example" : "clinical scenario"}`,
      }}
    >
      {loopSlides.map((child, index) => (
        <SwiperSlide key={index}>{child}</SwiperSlide>
      ))}
    </Swiper>
  );
}
