export type ListTree = {
  id: string;
  list_name: string;
  children: ListTree[];
};

export type List = {
  id: string;
  user_id: string;
  list_name: string;
  parent_list_id: string | null;
  created_at: string;
  updated_at: string;
};
