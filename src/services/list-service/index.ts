import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { ListTree, List } from "@/types/dashboard";

export const addListAndNestedList = async (
  data: { list_name: string; parent_list_id?: number },
  session: string,
  signal?: AbortSignal,
): Promise<List | undefined> => {
  try {
    toast.loading("Creating List...");

    const response: AxiosResponse = await axios.post(
      APIS.list.createListAndNestedList,
      data,
      { headers: { session }, signal },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to create list");
    }

    const responseData = response.data;
    toast.success("List Created Successfully!");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchLists = async (
  session: string,
  signal?: AbortSignal,
): Promise<ListTree[] | undefined> => {
  try {
    toast.loading("Fetching List...");

    const response: AxiosResponse = await axios.get(APIS.list.fetchList, {
      headers: { session },
      signal,
    });

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch list");
    }

    const responseData = response.data;
    toast.success("List Fetched Successfully!");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateList = async (
  list_name: string,
  list_id: number,
  session: string,
  signal?: AbortSignal,
): Promise<List | undefined> => {
  try {
    toast.loading("Updating List...");

    const response: AxiosResponse = await axios.put(
      APIS.list.updateList(list_id),
      { list_name },
      { headers: { session }, signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update list");
    }

    const responseData = response.data;
    toast.success("List Updated Successfully!");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateListOrder = async (
  data: { list_id: number | null; new_index: number; old_index: number },
  token: string,
  signal?: AbortSignal,
): Promise<List | undefined> => {
  try {
    toast.loading("Updating List Order...");

    const response: AxiosResponse = await axios.put(
      APIS.list.updateListOrder,
      data,
      { headers: { Authorization: `Bearer ${token}` }, signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update list order");
    }

    const responseData = response.data;
    toast.success("List Order Updated Successfully!");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const deleteList = async (
  listId: number,
  session: string,
  signal?: AbortSignal,
): Promise<List | undefined> => {
  try {
    toast.loading("Deleting List...");

    const response: AxiosResponse = await axios.delete(
      APIS.list.deleteList(listId),
      {
        headers: { session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to delete list");
    }

    const responseData = response.data;
    toast.success("List Deleted Successfully!");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
