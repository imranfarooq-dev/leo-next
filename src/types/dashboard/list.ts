export type ListTree = {
  id: number;
  title: string;
  children: ListTree[];
};

export type List = {
  id: number;
  user_id: string;
  list_name: string;
  parent_list_id: number | null;
  created_at: string;
  updated_at: string;
};
