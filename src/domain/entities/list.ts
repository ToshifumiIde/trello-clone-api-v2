export type List = {
  id: number;
  title: string;
  position: number;
  createdAt: Date;
  updatedAt: Date;
};

export type UpdateListInput = {
  id: number;
  title?: string;
  position?: number;
};
