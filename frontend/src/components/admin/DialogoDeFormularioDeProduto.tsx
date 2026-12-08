"use client";

import { useEffect, useState, type FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { useAppDispatch } from "@/store/hooksTipados";
import { saveProduct } from "@/store/produtosSlice";
import { productCategoriesInDisplayOrder } from "@/store/seletores";
import type { Product } from "@/types/modelosDaLoja";
import {
  normalizePriceText,
  validateProductForm,
  type ProductFormErrors,
  type ProductFormValues,
} from "@/utils/validacaoDeFormularios";
import { convertCentsToDecimalPrice, convertDecimalPriceToCents, formatCentsAsBrazilianReal } from "@/utils/dinheiroEmCentavos";
import { designColors, displayFontFamily, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";
import { dialogPopInKeyframes, shakeKeyframes } from "@/theme/animacoes";
import { IconeDeFechar } from "@/components/icons/IconesDeTraco";
import { BlocoDeImagemDoProduto } from "@/components/catalog/BlocoDeImagemDoProduto";
import { IndicadorDeNivelDeEstoque } from "@/components/catalog/IndicadorDeNivelDeEstoque";

const emptyProductFormValues: ProductFormValues = {
  name: "",
  description: "",
  unit: "",
  category: "",
  price: "",
  stock: "",
  imageUrl: "",
};

function convertProductToFormValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    description: product.description,
    unit: product.unit,
    category: product.category,
    price: product.price.replace(".", ","),
    stock: String(product.stock),
    imageUrl: product.imageUrl ?? "",
  };
}

function buildPreviewProduct(values: ProductFormValues, productId: number): Product {
  const normalizedPrice = normalizePriceText(values.price);
  const isPriceValid = /^\d+(\.\d{1,2})?$/.test(normalizedPrice);
  const stock = Number.parseInt(values.stock, 10);
  return {
    id: productId,
    name: values.name.trim() || "Nome do produto",
    description: values.description,
    unit: values.unit.trim() || "embalagem",
    category: values.category || "Categoria",
    price: isPriceValid ? convertCentsToDecimalPrice(convertDecimalPriceToCents(normalizedPrice)) : "0.00",
    stock: Number.isNaN(stock) ? 0 : Math.max(0, stock),
    imageUrl: values.imageUrl.trim() || null,
  };
}

interface DialogoDeFormularioDeProdutoProps {
  isOpen: boolean;
  productBeingEdited: Product | null;
  nextProductId: number;
  onClose: () => void;
  onSaved: (savedProduct: Product, wasCreated: boolean) => void;
}

export function DialogoDeFormularioDeProduto({
  isOpen,
  productBeingEdited,
  nextProductId,
  onClose,
  onSaved,
}: DialogoDeFormularioDeProdutoProps) {
  const dispatch = useAppDispatch();
  const [values, setValues] = useState<ProductFormValues>(emptyProductFormValues);
  const [touchedFields, setTouchedFields] = useState<Partial<Record<keyof ProductFormValues, boolean>>>({});
  const [invalidSubmitCount, setInvalidSubmitCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [serverErrorMessage, setServerErrorMessage] = useState<string | null>(null);
  const isEditing = productBeingEdited !== null;

  useEffect(() => {
    if (!isOpen) return;
    setValues(productBeingEdited ? convertProductToFormValues(productBeingEdited) : emptyProductFormValues);
    setTouchedFields({});
    setInvalidSubmitCount(0);
    setServerErrorMessage(null);
    setIsSaving(false);
  }, [isOpen, productBeingEdited]);

  const allErrors: ProductFormErrors = validateProductForm(values);
  const visibleErrorFor = (field: keyof ProductFormValues) =>
    invalidSubmitCount > 0 || touchedFields[field] ? allErrors[field] : undefined;

  const fieldProps = (field: keyof ProductFormValues) => ({
    id: `produto-${field}`,
    value: values[field],
    error: Boolean(visibleErrorFor(field)),
    helperText: visibleErrorFor(field),
    onChange: (event: { target: { value: string } }) => setValues((currentValues) => ({ ...currentValues, [field]: event.target.value })),
    onBlur: () => setTouchedFields((currentTouched) => ({ ...currentTouched, [field]: true })),
  });

  const submitProductForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;
    if (Object.keys(allErrors).length > 0) {
      setInvalidSubmitCount((count) => count + 1);
      return;
    }
    setIsSaving(true);
    setServerErrorMessage(null);
    const result = await dispatch(
      saveProduct({
        productId: productBeingEdited?.id ?? null,
        productInput: {
          name: values.name.trim(),
          description: values.description.trim(),
          unit: values.unit.trim(),
          category: values.category,
          price: convertCentsToDecimalPrice(convertDecimalPriceToCents(normalizePriceText(values.price))),
          stock: Number.parseInt(values.stock, 10),
          imageUrl: values.imageUrl.trim() || null,
        },
      }),
    );
    setIsSaving(false);
    if (saveProduct.fulfilled.match(result)) {
      onSaved(result.payload, !isEditing);
      return;
    }
    setServerErrorMessage(result.payload?.message ?? "Não foi possível salvar o produto. Tente de novo.");
  };

  const previewProduct = buildPreviewProduct(values, productBeingEdited?.id ?? nextProductId);

  return (
    <Dialog
      open={isOpen}
      onClose={isSaving ? undefined : onClose}
      maxWidth={false}
      aria-labelledby="titulo-formulario-de-produto"
      slotProps={{
        backdrop: { sx: { backgroundColor: "rgba(16,41,26,.42)", backdropFilter: "blur(3px)" } },
        paper: {
          sx: {
            width: "min(980px, calc(100% - 32px))",
            m: 2,
            borderRadius: "28px",
            boxShadow: "0 30px 80px -30px rgba(16,41,26,.55)",
            animation: `${dialogPopInKeyframes} .45s ${emphasizedEasing}`,
          },
        },
      }}
    >
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.5fr) minmax(0, 1fr)" } }}>
        <Box
          component="form"
          noValidate
          onSubmit={submitProductForm}
          key={invalidSubmitCount}
          sx={{
            p: { xs: 3, sm: 4 },
            display: "flex",
            flexDirection: "column",
            gap: 1.75,
            animation: invalidSubmitCount > 0 ? `${shakeKeyframes} .45s cubic-bezier(.36,.07,.19,.97)` : "none",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
            <div>
              <Box component="h2" id="titulo-formulario-de-produto" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 28, fontWeight: 400 }}>
                {isEditing ? "Editar produto" : "Novo produto"}
              </Box>
              <Box component="p" sx={{ m: "4px 0 0", fontSize: 14, color: designColors.textMuted }}>
                {isEditing ? "As mudanças aparecem na loja assim que você salvar." : "Preencha os dados para o produto aparecer na loja."}
              </Box>
            </div>
            <IconButton
              onClick={onClose}
              disabled={isSaving}
              aria-label="Fechar formulário de produto"
              sx={{ color: designColors.textMuted, "&:hover": { backgroundColor: designColors.mint, transform: "rotate(90deg)" } }}
            >
              <IconeDeFechar size={20} />
            </IconButton>
          </Box>

          {serverErrorMessage && (
            <Alert severity="error" sx={{ borderRadius: "14px" }}>
              {serverErrorMessage}
            </Alert>
          )}

          <TextField {...fieldProps("name")} label="Nome do produto" autoFocus />
          <TextField {...fieldProps("description")} label="Descrição" multiline minRows={2} maxRows={5} />
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.75 }}>
            <TextField {...fieldProps("unit")} label="Embalagem" placeholder="500 g" />
            <TextField {...fieldProps("category")} select label="Categoria">
              {productCategoriesInDisplayOrder.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              {...fieldProps("price")}
              label="Preço"
              inputMode="decimal"
              slotProps={{ input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> } }}
            />
            <TextField {...fieldProps("stock")} label="Estoque" inputMode="numeric" />
          </Box>
          <TextField
            {...fieldProps("imageUrl")}
            label="Imagem (opcional)"
            placeholder="/produtos/abacate.webp"
            helperText={visibleErrorFor("imageUrl") ?? "Caminho ou endereço da foto. Sem imagem, o cartão mostra as iniciais do produto."}
          />

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.25, pt: 1, flexWrap: "wrap" }}>
            <Button variant="outlined" onClick={onClose} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={isSaving} sx={{ minWidth: 168 }}>
              {isSaving && <CircularProgress size={18} thickness={5} sx={{ color: designColors.onGreen }} />}
              {isSaving ? "Salvando…" : isEditing ? "Salvar alterações" : "Cadastrar produto"}
            </Button>
          </Box>
        </Box>

        <Box
          aria-label="Prévia do produto na loja"
          sx={{
            display: { xs: "none", md: "flex" },
            flexDirection: "column",
            gap: 2,
            p: 3,
            backgroundColor: designColors.pageBackground,
            borderLeft: `1px solid ${designColors.border}`,
          }}
        >
          <Box component="p" sx={{ m: 0, fontSize: 13, color: designColors.textSubtle }}>
            Prévia na loja
          </Box>
          <Box
            sx={{
              backgroundColor: designColors.surface,
              border: `1px solid ${designColors.border}`,
              borderRadius: "22px",
              overflow: "hidden",
              boxShadow: "0 22px 40px -26px rgba(16,41,26,.32)",
            }}
          >
            <BlocoDeImagemDoProduto product={previewProduct} sx={{ height: 150, m: "8px 8px 0" }} />
            <Box sx={{ p: "14px 16px 18px", display: "flex", flexDirection: "column", gap: 1.25 }}>
              <div>
                <Box component="p" sx={{ m: 0, fontSize: 16, fontWeight: 500 }}>
                  {previewProduct.name}
                </Box>
                <Box component="p" sx={{ m: "3px 0 0", fontSize: 13, color: designColors.textSubtle }}>
                  {previewProduct.unit}
                </Box>
              </div>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                <Box component="span" sx={{ fontFamily: displayFontFamily, fontSize: 22, fontWeight: 500, ...tabularNumbers }}>
                  {formatCentsAsBrazilianReal(convertDecimalPriceToCents(previewProduct.price))}
                </Box>
                <IndicadorDeNivelDeEstoque key={previewProduct.stock} stock={previewProduct.stock} />
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
}
