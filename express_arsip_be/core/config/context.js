import { AsyncLocalStorage } from "async_hooks";

export const als = new AsyncLocalStorage();

export const getRequestContext = () => als.getStore() || null;

