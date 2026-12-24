package com.expensio.service;

import com.expensio.model.Expense;
import com.expensio.model.enums.ExpenseStatus;
import com.expensio.repository.ExpenseRepository;
import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ExpenseRepository expenseRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getSummary(UUID tenantId, LocalDate from, LocalDate to, UUID deptId, UUID catId, ExpenseStatus status) {
        List<Expense> expenses = filterExpenses(tenantId, from, to, deptId, catId, status);
        BigDecimal totalAmount = expenses.stream().map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        long approvedCount = expenses.stream().filter(e -> e.getStatus() == ExpenseStatus.APPROVED).count();
        long pendingCount = expenses.stream().filter(e -> e.getStatus() == ExpenseStatus.PENDING).count();

        return Map.of(
            "totalExpenses", expenses.size(),
            "totalAmount", totalAmount,
            "approvedCount", approvedCount,
            "pendingCount", pendingCount
        );
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMonthly(UUID tenantId, LocalDate from, LocalDate to, UUID deptId, UUID catId, ExpenseStatus status) {
        List<Expense> expenses = filterExpenses(tenantId, from, to, deptId, catId, status);
        DateTimeFormatter ym = DateTimeFormatter.ofPattern("yyyy-MM");

        Map<String, BigDecimal> grouped = new TreeMap<>();
        for (Expense e : expenses) {
            String month = e.getExpenseDate().format(ym);
            grouped.merge(month, e.getAmount(), BigDecimal::add);
        }

        return grouped.entrySet().stream()
            .map(entry -> Map.<String, Object>of("month", entry.getKey(), "totalAmount", entry.getValue()))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getDepartments(UUID tenantId, LocalDate from, LocalDate to, UUID deptId, UUID catId, ExpenseStatus status) {
        List<Expense> expenses = filterExpenses(tenantId, from, to, deptId, catId, status);
        Map<String, List<Expense>> grouped = expenses.stream()
            .collect(Collectors.groupingBy(e -> e.getDepartment().getName()));

        return grouped.entrySet().stream()
            .map(entry -> {
                BigDecimal sum = entry.getValue().stream().map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
                return Map.<String, Object>of(
                    "department", entry.getKey(),
                    "count", entry.getValue().size(),
                    "totalAmount", sum
                );
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public byte[] generateExcel(UUID tenantId, LocalDate from, LocalDate to, UUID deptId, UUID catId, ExpenseStatus status) {
        List<Expense> expenses = filterExpenses(tenantId, from, to, deptId, catId, status);
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Expenses Report");
            String[] cols = {"ID", "Title", "Category", "Department", "Submitted By", "Amount", "Currency", "Status", "Expense Date"};

            Row header = sheet.createRow(0);
            for (int i = 0; i < cols.length; i++) {
                header.createCell(i).setCellValue(cols[i]);
            }

            int rowIdx = 1;
            for (Expense e : expenses) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(e.getId().toString());
                row.createCell(1).setCellValue(e.getTitle());
                row.createCell(2).setCellValue(e.getCategory().getName());
                row.createCell(3).setCellValue(e.getDepartment().getName());
                row.createCell(4).setCellValue(e.getUser().getFullName());
                row.createCell(5).setCellValue(e.getAmount().doubleValue());
                row.createCell(6).setCellValue(e.getCurrency().name());
                row.createCell(7).setCellValue(e.getStatus().name());
                row.createCell(8).setCellValue(e.getExpenseDate().toString());
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate Excel report", ex);
        }
    }

    @Transactional(readOnly = true)
    public byte[] generatePdf(UUID tenantId, LocalDate from, LocalDate to, UUID deptId, UUID catId, ExpenseStatus status) {
        List<Expense> expenses = filterExpenses(tenantId, from, to, deptId, catId, status);
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document();
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16);
            doc.add(new Paragraph("Expensio Financial Expense Report", titleFont));
            doc.add(new Paragraph("Generated: " + LocalDate.now() + " | Total records: " + expenses.size()));
            doc.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(5);
            table.setWidthPercentage(100);
            for (String h : List.of("Title", "Department", "Category", "Amount", "Status")) {
                PdfPCell cell = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
                table.addCell(cell);
            }

            for (Expense e : expenses) {
                table.addCell(e.getTitle());
                table.addCell(e.getDepartment().getName());
                table.addCell(e.getCategory().getName());
                table.addCell(e.getAmount().toPlainString() + " " + e.getCurrency().name());
                table.addCell(e.getStatus().name());
            }

            doc.add(table);
            doc.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate PDF report", ex);
        }
    }

    private List<Expense> filterExpenses(UUID tenantId, LocalDate from, LocalDate to, UUID deptId, UUID catId, ExpenseStatus status) {
        return expenseRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId).stream()
            .filter(e -> from == null || !e.getExpenseDate().isBefore(from))
            .filter(e -> to == null || !e.getExpenseDate().isAfter(to))
            .filter(e -> deptId == null || e.getDepartment().getId().equals(deptId))
            .filter(e -> catId == null || e.getCategory().getId().equals(catId))
            .filter(e -> status == null || e.getStatus() == status)
            .toList();
    }
}
