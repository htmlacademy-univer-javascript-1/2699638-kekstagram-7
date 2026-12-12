
import { photos } from './data.js';
import { renderPictures } from './pictures.js';
import { openBigPicture } from './big-picture.js';

renderPictures(photos);

const picturesContainer = document.querySelector('.pictures');

picturesContainer.addEventListener('click', (evt) => {
  const pictureElement = evt.target.closest('.picture');

  if (!pictureElement || !picturesContainer.contains(pictureElement)) {
    return;
  }

  const pictureElements = picturesContainer.querySelectorAll('.picture');
  const pictureIndex = Array.from(pictureElements).indexOf(pictureElement);

  openBigPicture(photos[pictureIndex]);
});
