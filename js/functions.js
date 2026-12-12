
function checkStringLength(string, maxLength) {
  return string.length <= maxLength;
}

function isPalindrome(string) {
  const normalizedString = string.replaceAll(' ', '').toLowerCase();
  let reversedString = '';

  for (let i = normalizedString.length - 1; i >= 0; i--) {
    reversedString += normalizedString[i];
  }

  return normalizedString === reversedString;
}
export { checkStringLength, isPalindrome };

const timeToMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const isMeetingWithinWorkingDay = (
  workingDayStart,
  workingDayEnd,
  meetingStart,
  meetingDuration
) => {
  const start = timeToMinutes(workingDayStart);
  const end = timeToMinutes(workingDayEnd);
  const meeting = timeToMinutes(meetingStart);

  return meeting >= start && meeting + meetingDuration <= end;
};