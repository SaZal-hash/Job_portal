// Experience levels mapping with numeric values and display text
export const experienceLevels = [
  { value: 0, label: 'Entry Level', description: '0-1 years of experience' },
  { value: 1, label: 'Junior', description: '1-3 years of experience' },
  { value: 2, label: 'Mid-Level', description: '3-5 years of experience' },
  { value: 3, label: 'Senior', description: '5-8 years of experience' },
  { value: 4, label: 'Lead', description: '8-10 years of experience' },
  { value: 5, label: 'Manager', description: '10+ years of experience' },
  { value: 6, label: 'Director', description: '15+ years of experience' },
  { value: 7, label: 'Executive', description: '20+ years of experience' }
];

// Function to get experience level by value
export const getExperienceLevel = (value) => {
  return experienceLevels.find(level => level.value === value) || 
    { value: null, label: 'Not specified', description: 'Experience level not specified' };
};

// Function to get all experience level options for select inputs
export const getExperienceLevelOptions = () => {
  return experienceLevels.map(level => ({
    value: level.value,
    label: level.label
  }));
};
