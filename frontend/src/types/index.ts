export interface User {
  id: number;
  email: string;
}

export interface Todo {
  id: number;
  user_id: number;
  title: string;
  completed: boolean;
}