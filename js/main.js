
const getRandomInteger = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const getRandomArrayElement = (elements) =>
  elements[getRandomInteger(0, elements.length - 1)];

const NAMES = [
  'Артём',
  'Максим',
  'Алексей',
  'Иван',
  'Дмитрий',
  'Сергей',
  'Анна',
  'Мария',
];

const MESSAGES = [
  'Всё отлично!',
  'В целом всё неплохо. Но не всё.',
  'Когда вы делаете фотографию, хорошо бы убирать палец из кадра. В конце концов это просто непрофессионально.',
  'Моя бабушка случайно чихнула с фотоаппаратом в руках и у неё получилась фотография лучше.',
  'Я поскользнулся на банановой кожуре и уронил фотоаппарат на кота и у меня получилась фотография лучше.',
  'Лица у людей на фотке перекошены, как будто их избивают. Как можно было поймать такой неудачный момент?!',
];

const DESCRIPTIONS = [
  'Прекрасный день!',
  'Небольшое путешествие.',
  'Моменты, которые хочется запомнить.',
  'Красота вокруг нас.',
  'Немного повседневной жизни.',
];

let commentId = 0;

const createComment = () => {
  commentId++;

  return {
    id: commentId,
    avatar: `img/avatar-${getRandomInteger(1, 6)}.svg`,
    message: Array.from(
      { length: getRandomInteger(1, 2) },
      () => getRandomArrayElement(MESSAGES)
    ).join(' '),
    name: getRandomArrayElement(NAMES),
  };
};

const createComments = () =>
  Array.from(
    { length: getRandomInteger(0, 30) },
    createComment
  );

const createPhoto = (id) => ({
  id: id,
  url: `photos/${id}.jpg`,
  description: getRandomArrayElement(DESCRIPTIONS),
  likes: getRandomInteger(15, 200),
  comments: createComments(),
});

const photos = Array.from(
  { length: 25 },
  (_, index) => createPhoto(index + 1)
);

export { photos };
