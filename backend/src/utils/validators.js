// utils/validators.js
const validateDate = (dateString, fieldName) => {
  if (!dateString) return null;
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new Error(`Некорректная дата для поля ${fieldName}`);
  }
  return date;
};

const validateExperienceData = (data) => {
  const errors = [];
  
  if (!data.company) errors.push('Компания обязательна');
  if (!data.position) errors.push('Должность обязательна');
  
  try {
    if (data.startDate) validateDate(data.startDate, 'startDate');
  } catch (e) {
    errors.push(e.message);
  }
  
  try {
    if (data.endDate) validateDate(data.endDate, 'endDate');
  } catch (e) {
    errors.push(e.message);
  }
  
  return errors;
};

module.exports = {
  validateDate,
  validateExperienceData
};