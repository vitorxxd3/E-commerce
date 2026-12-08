"use client";

import { useState } from "react";
import NextLink from "next/link";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import InputBase from "@mui/material/InputBase";
import Snackbar from "@mui/material/Snackbar";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { useAppSelector } from "@/store/hooksTipados";
import { isAdministrator } from "@/store/contaSlice";
import type { Product } from "@/types/modelosDaLoja";
import { formatDecimalPriceAsBrazilianReal } from "@/utils/dinheiroEmCentavos";
import { formatProductCode, pluralize, removeAccentsAndLowercase } from "@/utils/formatacaoDeTexto";
import { getProductSymbol, getProductTileColors } from "@/utils/aparenciaDoProduto";
import {
  designColors,
  displayFontFamily,
  emphasizedEasing,
  pageContainerStyle,
  tabularNumbers,
  visuallyHiddenStyle,
} from "@/theme/tokensDeDesign";
import { fadeSlideUpKeyframes, shimmerKeyframes } from "@/theme/animacoes";
import { IconeDeBusca, IconeDeEditarPerfil, IconeDeMais, IconeDivisaParaDireita } from "@/components/icons/IconesDeTraco";
import { IndicadorDeNivelDeEstoque } from "@/components/catalog/IndicadorDeNivelDeEstoque";
import { DialogoDeFormularioDeProduto } from "./DialogoDeFormularioDeProduto";

function AvisoDeAcessoRestrito({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <Box sx={{ ...pageContainerStyle, py: 8 }}>
      <Box
        sx={{
          maxWidth: 620,
          p: { xs: 3, sm: 5 },
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 2,
          backgroundColor: designColors.surface,
          border: `1px solid ${designColors.border}`,
          borderRadius: "28px",
          animation: `${fadeSlideUpKeyframes} .5s ${emphasizedEasing}`,
        }}
      >
        <Box component="h1" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 36, fontWeight: 300 }}>
          Área restrita
        </Box>
        <Box component="p" sx={{ m: 0, color: designColors.textMuted, lineHeight: 1.6 }}>
          {isSignedIn
            ? "Só administradores podem cadastrar e editar produtos. Entre com uma conta de administrador para continuar."
            : "Entre com uma conta de administrador para cadastrar e editar produtos."}
        </Box>
        <Box sx={{ display: "flex", gap: 1.25, flexWrap: "wrap" }}>
          <Button component={NextLink} href="/entrar" variant="contained">
            Entrar como administrador
          </Button>
          <Button component={NextLink} href="/" variant="outlined">
            Voltar à loja
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

function MiniaturaDoProduto({ product }: { product: Product }) {
  const tileColors = getProductTileColors(product, product.stock === 0);
  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={{
        width: 44,
        height: 44,
        flex: "none",
        borderRadius: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: displayFontFamily,
        fontSize: 18,
        fontWeight: 300,
        backgroundColor: tileColors.background,
        color: tileColors.foreground,
        transition: `transform .4s ${emphasizedEasing}`,
      }}
    >
      {product.imageUrl ? (
        <Box component="img" src={product.imageUrl} alt="" loading="lazy" sx={{ width: "78%", height: "78%", objectFit: "contain", filter: product.stock === 0 ? "grayscale(1) opacity(.55)" : "none" }} />
      ) : (
        getProductSymbol(product.name)
      )}
    </Box>
  );
}

function EsqueletoDaTabelaDeProdutos() {
  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 1.5 }} aria-hidden="true">
      {Array.from({ length: 6 }, (_, rowIndex) => (
        <Box
          key={rowIndex}
          sx={{
            height: 52,
            borderRadius: "12px",
            background: `linear-gradient(90deg, ${designColors.borderSoft} 0%, #F8FBF6 50%, ${designColors.borderSoft} 100%)`,
            backgroundSize: "200% 100%",
            animation: `${shimmerKeyframes} 1.6s linear infinite`,
          }}
        />
      ))}
    </Box>
  );
}

export function PaginaDeAdministracaoDeProdutos() {
  const signedInProfile = useAppSelector((state) => state.account.signedInProfile);
  const { items: products, hasLoadedOnce } = useAppSelector((state) => state.products);
  const [adminSearchQuery, setAdminSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productBeingEdited, setProductBeingEdited] = useState<Product | null>(null);
  const [recentlySavedProductId, setRecentlySavedProductId] = useState<number | null>(null);
  const [savedConfirmationText, setSavedConfirmationText] = useState<string | null>(null);

  if (!isAdministrator(signedInProfile)) return <AvisoDeAcessoRestrito isSignedIn={Boolean(signedInProfile)} />;

  const normalizedQuery = removeAccentsAndLowercase(adminSearchQuery.trim());
  const filteredProducts = [...products]
    .sort((first, second) => first.id - second.id)
    .filter((product) => !normalizedQuery || removeAccentsAndLowercase(product.name).includes(normalizedQuery));
  const soldOutCount = products.filter((product) => product.stock === 0).length;
  const nextProductId = products.reduce((highestId, product) => Math.max(highestId, product.id), 0) + 1;

  const openNewProductForm = () => {
    setProductBeingEdited(null);
    setIsFormOpen(true);
  };

  const openEditProductForm = (product: Product) => {
    setProductBeingEdited(product);
    setIsFormOpen(true);
  };

  return (
    <Box sx={{ ...pageContainerStyle, pt: { xs: 3, sm: 4 }, pb: 6, animation: `${fadeSlideUpKeyframes} .5s ${emphasizedEasing}` }}>
      <Box component="nav" aria-label="Você está em" sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: 14, color: designColors.textSubtle, mb: 1.5 }}>
        <NextLink href="/">Início</NextLink>
        <IconeDivisaParaDireita size={14} />
        <span aria-current="page">Administração de produtos</span>
      </Box>

      <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 2, flexWrap: "wrap", mb: 3 }}>
        <div>
          <Box component="h1" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: { xs: 40, md: "clamp(44px, 3.2vw, 60px)" }, fontWeight: 300, letterSpacing: "-0.03em" }}>
            Produtos
          </Box>
          <Box component="p" sx={{ m: "6px 0 0", fontSize: 14, color: designColors.textMuted, ...tabularNumbers }}>
            {pluralize(products.length, "produto cadastrado", "produtos cadastrados")} · {pluralize(soldOutCount, "esgotado", "esgotados")}
          </Box>
        </div>
        <Button
          variant="contained"
          size="large"
          startIcon={<IconeDeMais />}
          onClick={openNewProductForm}
          sx={{ "&:hover .MuiButton-startIcon": { transform: "rotate(90deg)" } }}
        >
          Novo produto
        </Button>
      </Box>

      <Box
        sx={{
          backgroundColor: designColors.surface,
          border: `1px solid ${designColors.border}`,
          borderRadius: "24px",
          overflow: "hidden",
          boxShadow: "0 1px 2px rgba(16,41,26,.04), 0 16px 40px -24px rgba(16,41,26,.18)",
        }}
      >
        <Box sx={{ p: { xs: 2, sm: "18px 24px" }, borderBottom: `1px solid ${designColors.border}` }}>
          <Box
            component="label"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              maxWidth: 420,
              height: 44,
              px: 2,
              borderRadius: 999,
              border: `1px solid ${designColors.borderStrong}`,
              backgroundColor: designColors.pageBackground,
              color: designColors.textSubtle,
              transition: "border-color .15s, box-shadow .25s, background-color .15s",
              "&:focus-within": { borderColor: designColors.green, backgroundColor: designColors.surface, boxShadow: "0 0 0 4px rgba(34,197,94,.14)" },
            }}
          >
            <IconeDeBusca />
            <Box component="span" sx={visuallyHiddenStyle}>
              Filtrar produtos por nome
            </Box>
            <InputBase
              type="search"
              placeholder="Filtrar por nome"
              value={adminSearchQuery}
              onChange={(event) => setAdminSearchQuery(event.target.value)}
              sx={{ flex: 1, fontSize: 15 }}
            />
          </Box>
        </Box>

        {!hasLoadedOnce ? (
          <EsqueletoDaTabelaDeProdutos />
        ) : (
          <Box sx={{ overflowX: "auto" }}>
            <Table
              sx={{
                minWidth: { xs: 0, md: 760 },
                "& .admin-wide-column": { display: { xs: "none", md: "table-cell" } },
                "& .MuiTableCell-root": { px: { xs: 1.25, sm: 2 } },
                "& .MuiTableCell-root:first-of-type": { pl: { xs: 2, sm: 3 } },
                "& .MuiTableCell-root:last-of-type": { pr: { xs: 2, sm: 3 } },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell scope="col">Produto</TableCell>
                  <TableCell scope="col" className="admin-wide-column">Categoria</TableCell>
                  <TableCell scope="col" align="right">Preço</TableCell>
                  <TableCell scope="col" className="admin-wide-column">Estoque</TableCell>
                  <TableCell scope="col" align="right">
                    <Box component="span" sx={visuallyHiddenStyle}>
                      Ações
                    </Box>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProducts.map((product, rowIndex) => (
                  <TableRow
                    key={product.id}
                    sx={{
                      animation: `${fadeSlideUpKeyframes} .45s ${emphasizedEasing} ${Math.min(rowIndex, 10) * 0.03}s both`,
                      transition: "background-color .2s",
                      backgroundColor: product.id === recentlySavedProductId ? designColors.mintStrong : "transparent",
                      "&:hover": { backgroundColor: designColors.surfaceTinted },
                      "&:hover .admin-product-thumbnail > span": { transform: "scale(1.1) rotate(-4deg)" },
                      "&:last-child td": { borderBottom: 0 },
                    }}
                  >
                    <TableCell>
                      <Box className="admin-product-thumbnail" sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <MiniaturaDoProduto product={product} />
                        <div>
                          <Box component="p" sx={{ m: 0, fontWeight: 500 }}>
                            {product.name}
                          </Box>
                          <Box component="p" sx={{ m: "2px 0 0", fontSize: 13, color: designColors.textSubtle, ...tabularNumbers }}>
                            {formatProductCode(product.id)} · {product.unit}
                          </Box>
                          <Box sx={{ display: { xs: "flex", md: "none" }, flexDirection: "column", alignItems: "flex-start", gap: 0.5, mt: 0.75 }}>
                            <Box component="span" sx={{ fontSize: 13, color: designColors.textMuted }}>
                              {product.category}
                            </Box>
                            <IndicadorDeNivelDeEstoque stock={product.stock} />
                          </Box>
                        </div>
                      </Box>
                    </TableCell>
                    <TableCell className="admin-wide-column" sx={{ color: designColors.textMuted }}>
                      {product.category}
                    </TableCell>
                    <TableCell align="right" sx={{ ...tabularNumbers, whiteSpace: "nowrap" }}>
                      {formatDecimalPriceAsBrazilianReal(product.price)}
                    </TableCell>
                    <TableCell className="admin-wide-column">
                      <IndicadorDeNivelDeEstoque stock={product.stock} />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        variant="outlined"
                        startIcon={<IconeDeEditarPerfil />}
                        onClick={() => openEditProductForm(product)}
                        aria-label={`Editar ${product.name}`}
                        sx={{
                          minHeight: 40,
                          minWidth: { xs: 40, sm: 64 },
                          px: { xs: 1.25, sm: 2 },
                          "& .MuiButton-startIcon": { mr: { xs: 0, sm: 1 }, ml: { xs: 0, sm: -0.5 } },
                        }}
                      >
                        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                          Editar
                        </Box>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filteredProducts.length === 0 && (
              <Box component="p" sx={{ m: 0, p: 4, color: designColors.textMuted }}>
                Nenhum produto com “{adminSearchQuery.trim()}” no nome.
              </Box>
            )}
          </Box>
        )}
      </Box>

      <Alert severity="info" sx={{ mt: 2.5, borderRadius: "16px", backgroundColor: designColors.mint, color: designColors.inkSoft }}>
        O servidor também confere se quem está salvando é administrador. Esta tela só aparece para contas com esse papel.
      </Alert>

      <DialogoDeFormularioDeProduto
        isOpen={isFormOpen}
        productBeingEdited={productBeingEdited}
        nextProductId={nextProductId}
        onClose={() => setIsFormOpen(false)}
        onSaved={(savedProduct, wasCreated) => {
          setIsFormOpen(false);
          setRecentlySavedProductId(savedProduct.id);
          setSavedConfirmationText(wasCreated ? `“${savedProduct.name}” foi cadastrado.` : `“${savedProduct.name}” foi atualizado.`);
          window.setTimeout(() => setRecentlySavedProductId(null), 2200);
        }}
      />

      <Snackbar
        open={savedConfirmationText !== null}
        autoHideDuration={3500}
        onClose={() => setSavedConfirmationText(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setSavedConfirmationText(null)}
          sx={{ borderRadius: "16px", backgroundColor: designColors.forest, color: "#FFFFFF", alignItems: "center" }}
        >
          {savedConfirmationText}
        </Alert>
      </Snackbar>
    </Box>
  );
}
