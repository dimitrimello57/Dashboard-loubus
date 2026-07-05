import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 48, fontSize: 11, lineHeight: 1.5, fontFamily: "Helvetica" },
  title: { fontSize: 14, fontWeight: 700, marginBottom: 16, textAlign: "center" },
  body: { whiteSpace: "pre-wrap" },
});

export function ContractPdf({ content }: { content: string }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Loubus BR — Contrato de Prestação de Serviços</Text>
        <Text style={styles.body}>{content}</Text>
      </Page>
    </Document>
  );
}
