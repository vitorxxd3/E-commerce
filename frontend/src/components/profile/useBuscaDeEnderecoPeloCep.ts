"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchAddressByPostalCode, type AddressFoundByPostalCode } from "@/api/buscaDeEnderecoPorCep";
import { keepOnlyDigits } from "@/utils/formatacaoDeTexto";

export type PostalCodeLookupStatus = "idle" | "searching" | "found" | "not-found" | "unavailable";

export function useBuscaDeEnderecoPeloCep(onAddressFound: (address: AddressFoundByPostalCode) => void) {
  const [lookupStatus, setLookupStatus] = useState<PostalCodeLookupStatus>("idle");
  const pendingLookupController = useRef<AbortController | null>(null);
  const latestOnAddressFound = useRef(onAddressFound);

  useEffect(() => {
    latestOnAddressFound.current = onAddressFound;
  }, [onAddressFound]);

  useEffect(() => () => pendingLookupController.current?.abort(), []);

  const cancelPostalCodeLookup = useCallback(() => {
    pendingLookupController.current?.abort();
    pendingLookupController.current = null;
    setLookupStatus("idle");
  }, []);

  const lookUpPostalCode = useCallback(
    (postalCode: string) => {
      cancelPostalCodeLookup();
      if (keepOnlyDigits(postalCode).length !== 8) return;

      const lookupController = new AbortController();
      pendingLookupController.current = lookupController;
      setLookupStatus("searching");

      fetchAddressByPostalCode(postalCode, lookupController.signal)
        .then((foundAddress) => {
          if (lookupController.signal.aborted) return;
          if (!foundAddress) {
            setLookupStatus("not-found");
            return;
          }
          setLookupStatus("found");
          latestOnAddressFound.current(foundAddress);
        })
        .catch(() => {
          if (!lookupController.signal.aborted) setLookupStatus("unavailable");
        });
    },
    [cancelPostalCodeLookup],
  );

  return { lookupStatus, lookUpPostalCode, cancelPostalCodeLookup };
}
