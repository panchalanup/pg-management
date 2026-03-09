import React from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
} from '@tanstack/react-table';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

const DataTable = ({ 
  data, 
  columns, 
  onRowClick,
  emptyMessage = "No data available",
}) => {
  const [sorting, setSorting] = React.useState([]);
  const [columnFilters, setColumnFilters] = React.useState([]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <TableContainer 
      component={Paper}
      elevation={0}
      sx={{
        borderRadius: 4,
        border: '2px solid',
        borderColor: 'grey.200',
        overflow: 'hidden',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
      }}
    >
      <Table sx={{ minWidth: 650 }}>
        <TableHead>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow 
              key={headerGroup.id}
              sx={{
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.04) 0%, rgba(139, 92, 246, 0.06) 100%)',
              }}
            >
              {headerGroup.headers.map((header) => (
                <TableCell
                  key={header.id}
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    color: 'slate.700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    borderBottom: '2px solid',
                    borderColor: 'grey.300',
                    py: 2.5,
                    px: 3,
                  }}
                >
                  {header.isPlaceholder ? null : (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        cursor: header.column.getCanSort() ? 'pointer' : 'default',
                        userSelect: 'none',
                      }}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {header.column.getCanSort() && (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            opacity: header.column.getIsSorted() ? 1 : 0.4,
                            transition: 'all 0.2s ease',
                            '&:hover': { 
                              opacity: 1,
                              transform: 'scale(1.1)',
                            },
                          }}
                        >
                          {header.column.getIsSorted() === 'asc' ? (
                            <ArrowUp size={18} color="#6366f1" strokeWidth={3} />
                          ) : header.column.getIsSorted() === 'desc' ? (
                            <ArrowDown size={18} color="#6366f1" strokeWidth={3} />
                          ) : (
                            <ArrowUpDown size={18} color="#64748b" strokeWidth={2.5} />
                          )}
                        </Box>
                      )}
                    </Box>
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableHead>
        <TableBody>
          {table.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell 
                colSpan={columns.length} 
                align="center"
                sx={{ 
                  py: 12,
                  bgcolor: 'grey.50',
                }}
              >
                <Typography 
                  variant="body1" 
                  color="text.secondary"
                  sx={{
                    fontWeight: 500,
                    fontSize: '1rem',
                  }}
                >
                  {emptyMessage}
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                onClick={() => onRowClick && onRowClick(row.original)}
                sx={{
                  cursor: onRowClick ? 'pointer' : 'default',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    bgcolor: onRowClick ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                    transform: onRowClick ? 'scale(1.001)' : 'none',
                  },
                  '&:nth-of-type(even)': {
                    bgcolor: 'grey.50',
                    '&:hover': {
                      bgcolor: onRowClick ? 'rgba(99, 102, 241, 0.06)' : 'grey.50',
                    },
                  },
                  '&:last-child td': {
                    borderBottom: 0,
                  },
                }}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    sx={{
                      py: 2.5,
                      px: 3,
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      color: 'slate.800',
                      borderColor: 'grey.200',
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default DataTable;
