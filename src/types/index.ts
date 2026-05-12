export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Meal {
  id: string;
  userId: string;
  loggedAt: string;
}

export interface Recipe {
  id: string;
  title: string;
}
