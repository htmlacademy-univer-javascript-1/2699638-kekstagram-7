
import { sendData } from './api.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = document.querySelector('.img-upload__input');
const uploadOverlay = document.querySelector('.img-upload__overlay');
const uploadCancelButton = document.querySelector('.img-upload__cancel');
const submitButton = document.querySelector('.img-upload__submit');

const hashtagsField = uploadForm.querySelector('.text__hashtags');
const descriptionField = uploadForm.querySelector('.text__description');

const previewImage = uploadForm.querySelector('.img-upload__preview img');
const scaleValueField = uploadForm.querySelector('.scale__control--value');
const smallerButton = uploadForm.querySelector('.scale__control--smaller');
const biggerButton = uploadForm.querySelector('.scale__control--bigger');

const effectLevelSlider = uploadForm.querySelector('.effect-level__slider');
const effectLevelField = uploadForm.querySelector('.effect-level__value');
const effectLevelContainer = uploadForm.querySelector('.img-upload__effect-level');
const effectRadios = uploadForm.querySelectorAll('.effects__radio');

const MIN_SCALE = 25;
const MAX_SCALE = 100;
const SCALE_STEP = 25;

const MAX_HASHTAGS_COUNT = 5;
const MAX_HASHTAG_LENGTH = 20;
const MAX_COMMENT_LENGTH = 140;

let currentScale = MAX_SCALE;
let previewUrl = null;

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'pristine-error',
});

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const isHashtagsCountValid = (value) => {
  const hashtags = getHashtags(value);

  return hashtags.length <= MAX_HASHTAGS_COUNT;
};

const isHashtagLengthValid = (value) => {
  const hashtags = getHashtags(value);

  return hashtags.every((hashtag) => hashtag.length <= MAX_HASHTAG_LENGTH);
};

const isHashtagFormatValid = (value) => {
  const hashtags = getHashtags(value);

  return hashtags.every((hashtag) => /^#[a-zA-Z0-9]{1,19}$/.test(hashtag));
};

const areHashtagsUnique = (value) => {
  const hashtags = getHashtags(value).map((hashtag) => hashtag.toLowerCase());

  return new Set(hashtags).size === hashtags.length;
};

const isCommentLengthValid = (value) => value.length <= MAX_COMMENT_LENGTH;

pristine.addValidator(
  hashtagsField,
  isHashtagsCountValid,
  'Нельзя указать больше пяти хештегов'
);

pristine.addValidator(
  hashtagsField,
  isHashtagLengthValid,
  'Длина хештега не должна превышать 20 символов'
);

pristine.addValidator(
  hashtagsField,
  isHashtagFormatValid,
  'Хештег должен начинаться с # и содержать только латинские буквы и цифры'
);

pristine.addValidator(
  hashtagsField,
  areHashtagsUnique,
  'Хештеги не должны повторяться'
);

pristine.addValidator(
  descriptionField,
  isCommentLengthValid,
  'Комментарий не должен превышать 140 символов'
);

// Масштабирование изображения

const updateScale = (scale) => {
  currentScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));

  scaleValueField.value = `${currentScale}%`;
  previewImage.style.transform = `scale(${currentScale / 100})`;
};

smallerButton.addEventListener('click', () => {
  updateScale(currentScale - SCALE_STEP);
});

biggerButton.addEventListener('click', () => {
  updateScale(currentScale + SCALE_STEP);
});

// Настройки эффектов

const EFFECTS = {
  none: {
    style: 'none',
    min: 0,
    max: 100,
    step: 1,
    start: 100,
    unit: '',
  },
  chrome: {
    style: 'grayscale',
    min: 0,
    max: 1,
    step: 0.1,
    start: 1,
    unit: '',
  },
  sepia: {
    style: 'sepia',
    min: 0,
    max: 1,
    step: 0.1,
    start: 1,
    unit: '',
  },
  marvin: {
    style: 'invert',
    min: 0,
    max: 100,
    step: 1,
    start: 100,
    unit: '%',
  },
  phobos: {
    style: 'blur',
    min: 0,
    max: 3,
    step: 0.1,
    start: 3,
    unit: 'px',
  },
  heat: {
    style: 'brightness',
    min: 1,
    max: 3,
    step: 0.1,
    start: 3,
    unit: '',
  },
};

let currentEffect = 'none';

noUiSlider.create(effectLevelSlider, {
  range: {
    min: 0,
    max: 100,
  },
  start: 100,
  step: 1,
  connect: 'lower',
});

const applyEffect = (effectName, value) => {
  const effect = EFFECTS[effectName];

  if (effectName === 'none') {
    previewImage.style.filter = 'none';
  } else {
    previewImage.style.filter = `${effect.style}(${value}${effect.unit})`;
  }

  effectLevelField.value = value;
};

const changeEffect = (effectName) => {
  currentEffect = effectName;

  const effect = EFFECTS[effectName];

  if (effectName === 'none') {
    effectLevelContainer.classList.add('hidden');
  } else {
    effectLevelContainer.classList.remove('hidden');
  }

  effectLevelSlider.noUiSlider.updateOptions({
    range: {
      min: effect.min,
      max: effect.max,
    },
    step: effect.step,
  });

  effectLevelSlider.noUiSlider.set(effect.start);
  applyEffect(effectName, effect.start);
};

effectLevelSlider.noUiSlider.on('update', (values, handle) => {
  const value = Number(values[handle]);

  applyEffect(currentEffect, value);
});

effectRadios.forEach((radio) => {
  radio.addEventListener('change', () => {
    if (radio.checked) {
      changeEffect(radio.value);
    }
  });
});

// Сброс настроек редактора

const resetEditor = () => {
  updateScale(MAX_SCALE);

  const defaultEffect = uploadForm.querySelector('#effect-none');
  defaultEffect.checked = true;

  changeEffect('none');
};

// Закрытие формы

const closeUploadOverlay = () => {
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');

  uploadForm.reset();
  uploadInput.value = '';

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  previewImage.src = 'img/upload-default-image.jpg';

  resetEditor();
  pristine.reset();
};

const openUploadOverlay = () => {
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
};

// Сообщения об отправке

const closeUploadMessage = () => {
  const message = document.querySelector('.success, .error');

  if (message) {
    message.remove();
  }
};

const showUploadMessage = (templateId) => {
  closeUploadMessage();

  const template = document.querySelector(`#${templateId}`);
  const message = template.content.cloneNode(true);

  document.body.append(message);

  const messageElement = document.querySelector(`.${templateId}`);
  const closeButton = messageElement.querySelector(`.${templateId}__button`);

  closeButton.addEventListener('click', closeUploadMessage);
};

// Отправка данных на сервер

const onUploadFormSubmit = async (evt) => {
  evt.preventDefault();

  if (!pristine.validate()) {
    return;
  }

  submitButton.disabled = true;

  try {
    const formData = new FormData(uploadForm);

    await sendData(formData);

    closeUploadOverlay();
    showUploadMessage('success');
  } catch (error) {
    if (error) {
      showUploadMessage('error');
    }
  } finally {
    submitButton.disabled = false;
  }
};

// Предварительный просмотр загруженной фотографии

const loadPreview = () => {
  const file = uploadInput.files[0];

  if (!file) {
    return;
  }

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }

  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
};

// Обработчики событий

uploadInput.addEventListener('change', () => {
  if (uploadInput.files.length > 0) {
    loadPreview();
    resetEditor();
    openUploadOverlay();
  }
});

uploadCancelButton.addEventListener('click', (evt) => {
  evt.preventDefault();
  closeUploadOverlay();
});

document.addEventListener('keydown', (evt) => {
  if (evt.key === 'Escape' && document.querySelector('.success, .error')) {
    evt.stopPropagation();
    closeUploadMessage();
    return;
  }

  if (evt.key === 'Escape' && !uploadOverlay.classList.contains('hidden')) {
    closeUploadOverlay();
  }
});

document.addEventListener('click', (evt) => {
  const message = document.querySelector('.success, .error');

  if (message && !evt.target.closest('.success__inner, .error__inner')) {
    closeUploadMessage();
  }
});

hashtagsField.addEventListener('keydown', (evt) => {
  if (evt.key === 'Escape') {
    evt.stopPropagation();
  }
});

descriptionField.addEventListener('keydown', (evt) => {
  if (evt.key === 'Escape') {
    evt.stopPropagation();
  }
});

uploadForm.addEventListener('submit', onUploadFormSubmit);

// Начальные настройки редактора

resetEditor();
