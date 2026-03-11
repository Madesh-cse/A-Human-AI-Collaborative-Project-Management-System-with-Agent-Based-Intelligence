export function extractProblemAndComponent(message: string) {

  const components = [
    "login",
    "register",
    "signup",
    "dashboard",
    "navbar",
    "sidebar",
    "profile",
    "home"
  ];

  const lower = message.toLowerCase();

  let component: string | null = null;

  // ------------------------
  // Detect component
  // ------------------------
  for (const comp of components) {
    if (lower.includes(comp)) {
      component = comp;
      break;
    }
  }

  // ------------------------
  // Detect problem
  // ------------------------

  let problem = message;

  if (component) {

    const regex = new RegExp(`(.+?)\\s+in\\s+${component}`, "i");

    const match = message.match(regex);

    if (match) {
      problem = match[1];
    }

  }

  return {
    component,
    problem
  };

}