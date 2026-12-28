/**
 * Generates a deterministic mock study plan for local development
 * when OpenAI API credits are unavailable.
 * @param {string} courseName - Name of the course
 * @param {string} goal - User's study goal
 * @param {number} availableHours - Positive number of available hours
 * @returns {Array<{title: string, description: string, estimatedHours: number}>}
 */
export const generateMockStudyPlan = (courseName, goal, availableHours) => {
  const total = Number(availableHours);

  // Split total hours into 3 balanced steps that sum up to <= availableHours
  const step1Hours = Number((total * 0.25).toFixed(1)) || 0.5;
  const step2Hours = Number((total * 0.45).toFixed(1)) || 0.5;
  const step3Hours = Number(Math.max(0.5, total - step1Hours - step2Hours).toFixed(1));

  return [
    {
      title: `Review core concepts in ${courseName}`,
      description: `Go over the main notes and definitions related to: ${goal}.`,
      estimatedHours: step1Hours,
    },
    {
      title: `Hands-on practice for ${courseName}`,
      description: `Solve exercises and examples focused on achieving your goal: ${goal}.`,
      estimatedHours: step2Hours,
    },
    {
      title: `Summary and self-test`,
      description: `Combine the topics you practiced and review any weak points.`,
      estimatedHours: step3Hours,
    },
  ];
};