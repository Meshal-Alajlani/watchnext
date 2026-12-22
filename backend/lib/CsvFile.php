<?php
declare(strict_types=1);

// Reads the CSV files the training notebooks produce.
final class CsvFile
{
    /**
     * Row by row as [column => value], after checking that the file has the columns we need.
     * @param list<string> $columns
     */
    public static function rows(string $file, array $columns): Generator
    {
        $handle = fopen($file, 'rb');
        $header = fgetcsv($handle, null, ',', '"', '');
        $header[0] = preg_replace('/^\xEF\xBB\xBF/', '', $header[0]);   // ignore a UTF-8 BOM if present
        if ($missing = array_diff($columns, $header)) {
            throw new RuntimeException(basename($file) . ' is missing columns: ' . implode(', ', $missing));
        }
        $line = 1;
        while (($values = fgetcsv($handle, null, ',', '"', '')) !== false) {
            $line++;
            if ($values === [null]) {
                continue;                    // blank line
            }
            if (count($values) !== count($header)) {
                throw new RuntimeException(basename($file) . " line $line has " . count($values) . ' values, expected ' . count($header));
            }
            yield array_combine($header, $values);
        }
        fclose($handle);
    }
}
