import { useMutation } from "@tanstack/react-query";
import { downloadVatPdf, processVatFile } from "../vatApi";

export const useProcessVatFile = () => {
  return useMutation((file: File) => processVatFile(file));
};

export const useDownloadVatPdf = () => {
  return useMutation((file: File) => downloadVatPdf(file));
}