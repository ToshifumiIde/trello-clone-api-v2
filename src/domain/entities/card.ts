export type Card = {
  id: number;
  title: string;
  description: string | null;
  position: number;
  completed: boolean;
  dueDate: Date | null;
  listId: number;
  createdAt: Date;
  updatedAt: Date;
};

export type UpdateCardInput = {
  id: number;
  title?: string;
  description?: string | null;
  position?: number;
  completed?: boolean;
  dueDate?: Date | null;
  listId?: number;
};
