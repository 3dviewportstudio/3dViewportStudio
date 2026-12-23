import data from "../data/products.json";
import type { Product } from "./types";

export const products = data as unknown as Product[];
