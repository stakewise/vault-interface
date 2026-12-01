import { SwiperProps } from 'swiper/react'

import {
  A11y,
  Keyboard,
  EffectFade,
  Pagination,
} from 'swiper/modules'


const getConfig = (values: Partial<SwiperProps>): SwiperProps => ({
  effect: 'fade',
  slidesPerView: 1,
  autoHeight: true,
  allowTouchMove: true,
  centeredSlides: true,
  centerInsufficientSlides: true,
  keyboard:{
    enabled: true,
  },
  pagination: {
    type: 'progressbar',
  },
  a11y: {
    nextSlideMessage: 'Next slide',
    prevSlideMessage: 'Previous slide',
  },
  modules: [
    A11y,
    Keyboard,
    EffectFade,
    Pagination,
  ],
  ...values,
})


export default getConfig
