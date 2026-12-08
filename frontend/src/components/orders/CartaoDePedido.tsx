import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import type { Order } from "@/types/modelosDaLoja";
import { formatDecimalPriceAsBrazilianReal } from "@/utils/dinheiroEmCentavos";
import { formatOrderDate, formatOrderNumber, pluralize } from "@/utils/formatacaoDeTexto";
import { designColors, displayFontFamily, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";

export function CartaoDePedido({ order }: { order: Order }) {
  const totalItemCount = order.items.reduce((count, orderItem) => count + orderItem.quantity, 0);

  return (
    <Box
      component="article"
      sx={{
        height: "100%",
        overflow: "hidden",
        backgroundColor: designColors.surface,
        border: `1px solid ${designColors.border}`,
        borderRadius: "24px",
        boxShadow: "0 1px 2px rgba(16,41,26,.04), 0 16px 40px -24px rgba(16,41,26,.18)",
        transition: `transform .45s ${emphasizedEasing}, box-shadow .35s, border-color .2s`,
        "&:hover": {
          transform: "translateY(-4px)",
          borderColor: designColors.mintBorder,
          boxShadow: "0 1px 2px rgba(16,41,26,.04), 0 28px 50px -28px rgba(16,41,26,.3)",
        },
        "& tbody tr": { transition: "background-color .2s" },
        "& tbody tr:hover": { backgroundColor: designColors.surfaceTinted },
        "& tbody tr:last-child td": { borderBottom: 0 },
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 1.5, p: "20px 24px 18px" }}>
        <div>
          <Box component="h2" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 22, fontWeight: 400, ...tabularNumbers }}>
            Pedido #{formatOrderNumber(order.id)}
          </Box>
          <Box component="p" sx={{ m: "4px 0 0", color: designColors.textMuted, fontSize: 14, ...tabularNumbers }}>
            {formatOrderDate(order.createdAt)} · {pluralize(totalItemCount, "item", "itens")}
          </Box>
        </div>
        <Box sx={{ textAlign: "right" }}>
          <Box component="p" sx={{ m: 0, color: designColors.textSubtle, fontSize: 13 }}>
            Total
          </Box>
          <Box component="p" sx={{ m: "2px 0 0", fontFamily: displayFontFamily, fontSize: 26, fontWeight: 500, ...tabularNumbers }}>
            {formatDecimalPriceAsBrazilianReal(order.total)}
          </Box>
        </Box>
      </Box>
      <Box sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell scope="col">Produto</TableCell>
              <TableCell scope="col" align="right">Qtd.</TableCell>
              <TableCell scope="col" align="right">Preço unit.</TableCell>
              <TableCell scope="col" align="right">Subtotal</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {order.items.map((orderItem) => (
              <TableRow key={orderItem.productId}>
                <TableCell>{orderItem.productName}</TableCell>
                <TableCell align="right" sx={tabularNumbers}>
                  {orderItem.quantity}
                </TableCell>
                <TableCell align="right" sx={{ ...tabularNumbers, color: designColors.textMuted }}>
                  {formatDecimalPriceAsBrazilianReal(orderItem.unitPrice)}
                </TableCell>
                <TableCell align="right" sx={tabularNumbers}>
                  {formatDecimalPriceAsBrazilianReal(orderItem.subtotal)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
}
