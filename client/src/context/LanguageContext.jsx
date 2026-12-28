import { createContext, useContext, useEffect, useState } from "react";

const translations = {
  en: {
    appName: "Study Planner AI",
    createAccount: "Create Account",
    signIn: "Sign In",
    name: "Name",
    fullNamePlaceholder: "Your full name",
    email: "Email",
    emailPlaceholder: "name@example.com",
    password: "Password",
    passwordPlaceholder: "At least 6 characters",
    pleaseWait: "Please wait...",
    register: "Register",
    login: "Login",
    alreadyHaveAccount: "Already have an account?",
    noAccount: "Don't have an account?",
    registrationSuccess: "Registration successful! You can now log in.",
    welcome: "Welcome, {name}",
    student: "Student",
    logout: "Logout",
    openTasks: "Open Tasks",
    completedTasks: "Completed Tasks",
    completionRate: "Completion Rate",
    progressDescription: "Overall task completion",
    editCourse: "Edit Course",
    addNewCourse: "Add New Course",
    courseNamePlaceholder: "Course name (e.g. JavaScript)",
    shortDescriptionPlaceholder: "Short description",
    saveChanges: "Save Changes",
    addCourse: "Add Course",
    cancel: "Cancel",
    yourCourses: "Your Courses",
    loadingCourses: "Loading courses...",
    noCourses: "No courses yet. Add your first course above!",
    noDescription: "No description",
    open: "Open",
    edit: "Edit",
    delete: "Delete",
    deleteCourseConfirm: "Delete this course and all of its associated tasks?",
    courseNameRequired: "Course name is required.",
    backToDashboard: "← Back to Dashboard",
    course: "Course",
    editTask: "Edit Task",
    addNewTask: "Add New Task",
    taskTitlePlaceholder: "Task title",
    taskDescriptionPlaceholder: "Task description",
    saveTask: "Save Task",
    addTask: "Add Task",
    taskTitleAndDueDateRequired: "Task title and due date are required.",
    tasks: "Tasks",
    loadingTasks: "Loading tasks...",
    noTasks: "No tasks for this course yet.",
    due: "Due: {date}",
    aiStudyPlanGenerator: "AI Study Plan Generator",
    studyPlanDescription:
      "Enter a study goal and how many hours you have available to get suggested tasks.",
    goalPlaceholder: "Goal (e.g. Exam on functions and arrays)",
    hoursPlaceholder: "Hours",
    generating: "Generating...",
    generatePlan: "Generate Plan",
    validGoalAndHours: "Please enter a valid goal and a positive number of hours.",
    chooseDueDate: "Please choose a due date before adding this suggestion.",
    suggestedTasks: "Suggested Tasks (choose a due date to add)",
    addAsTask: "Add as Task",
    switchToEnglish: "Switch language to English",
    switchToHebrew: "Switch language to Hebrew",
  },
  he: {
    appName: "מתכנן הלימודים AI",
    createAccount: "יצירת חשבון",
    signIn: "התחברות",
    name: "שם",
    fullNamePlaceholder: "השם המלא שלך",
    email: "דואר אלקטרוני",
    emailPlaceholder: "name@example.com",
    password: "סיסמה",
    passwordPlaceholder: "לפחות 6 תווים",
    pleaseWait: "נא להמתין...",
    register: "הרשמה",
    login: "התחברות",
    alreadyHaveAccount: "כבר יש לך חשבון?",
    noAccount: "אין לך חשבון?",
    registrationSuccess: "ההרשמה הושלמה בהצלחה! אפשר להתחבר עכשיו.",
    welcome: "ברוך הבא, {name}",
    student: "תלמיד",
    logout: "התנתקות",
    openTasks: "משימות פתוחות",
    completedTasks: "משימות שהושלמו",
    completionRate: "אחוז השלמה",
    progressDescription: "ההתקדמות הכוללת במשימות",
    editCourse: "עריכת קורס",
    addNewCourse: "הוספת קורס חדש",
    courseNamePlaceholder: "שם הקורס (למשל JavaScript)",
    shortDescriptionPlaceholder: "תיאור קצר",
    saveChanges: "שמירת שינויים",
    addCourse: "הוספת קורס",
    cancel: "ביטול",
    yourCourses: "הקורסים שלך",
    loadingCourses: "הקורסים נטענים...",
    noCourses: "עדיין אין קורסים. הוסף את הקורס הראשון שלך למעלה!",
    noDescription: "אין תיאור",
    open: "פתיחה",
    edit: "עריכה",
    delete: "מחיקה",
    deleteCourseConfirm: "למחוק את הקורס ואת כל המשימות המשויכות אליו?",
    courseNameRequired: "נדרש להזין שם קורס.",
    backToDashboard: "← חזרה ללוח הבקרה",
    course: "קורס",
    editTask: "עריכת משימה",
    addNewTask: "הוספת משימה חדשה",
    taskTitlePlaceholder: "כותרת המשימה",
    taskDescriptionPlaceholder: "תיאור המשימה",
    saveTask: "שמירת המשימה",
    addTask: "הוספת משימה",
    taskTitleAndDueDateRequired: "נדרשים כותרת למשימה ותאריך יעד.",
    tasks: "משימות",
    loadingTasks: "המשימות נטענות...",
    noTasks: "עדיין אין משימות בקורס הזה.",
    due: "לתאריך: {date}",
    aiStudyPlanGenerator: "יצירת תוכנית לימודים בעזרת AI",
    studyPlanDescription:
      "כתוב את מטרת הלימוד ואת מספר השעות הזמינות כדי לקבל הצעות למשימות.",
    goalPlaceholder: "מטרה (למשל: מבחן על פונקציות ומערכים)",
    hoursPlaceholder: "שעות",
    generating: "התוכנית נוצרת...",
    generatePlan: "יצירת תוכנית",
    validGoalAndHours: "יש להזין מטרה תקינה ומספר שעות חיובי.",
    chooseDueDate: "יש לבחור תאריך יעד לפני הוספת ההצעה.",
    suggestedTasks: "משימות מוצעות (יש לבחור תאריך יעד להוספה)",
    addAsTask: "הוספה כמשימה",
    switchToEnglish: "החלפת שפה לאנגלית",
    switchToHebrew: "החלפת שפה לעברית",
  },
};

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("language");
    return savedLanguage === "en" || savedLanguage === "he" ? savedLanguage : "he";
  });

  useEffect(() => {
    document.documentElement.dir = language === "he" ? "rtl" : "ltr";
    document.documentElement.lang = language;
    localStorage.setItem("language", language);
  }, [language]);

  const t = (key, values = {}) => {
    const template = translations[language][key] || translations.en[key] || key;
    return template.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Keep the context hook export alongside its provider, matching the existing auth context pattern.
// eslint-disable-next-line react-refresh/only-export-components
export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useTranslation must be used inside a LanguageProvider");
  }
  return context;
};

export const LanguageToggle = () => {
  const { language, setLanguage, t } = useTranslation();
  const nextLanguage = language === "he" ? "en" : "he";

  return (
    <button
      type="button"
      className="btn-secondary language-toggle"
      onClick={() => setLanguage(nextLanguage)}
      aria-label={t(language === "he" ? "switchToEnglish" : "switchToHebrew")}
    >
      {language === "he" ? "EN" : "עב"}
    </button>
  );
};
