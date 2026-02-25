'use client'
import { useBank } from "@/context/BankContext";
import { useLoading } from "@/context/LoadingContext";
import { currentDateFormatedDDMMYYY, formatCurrency } from "@/utils/functions";
import { MoreVert } from "@mui/icons-material";
import {
  Box, Button, Divider, IconButton, Pagination, Paper, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Typography, useMediaQuery, FormControl, InputLabel, MenuItem, Select,
  Chip, Menu, Tabs, Tab
} from "@mui/material";
import { useTheme } from '@mui/material/styles';
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

const pageSize = 10;

export default function Withdraw() {
  const isMounted = useRef(true);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { getTransactions, updateTransaction } = useBank();
  const { handleLoading, handleCloseLoading } = useLoading();

  const [tab, setTab] = useState('pendentes');
  const [types] = useState([1]);
  const [transactions, setTransactions] = useState([]);
  const [hasMoreItems, setHasMoreItems] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState([4]);

  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const handleTabChange = async (_, newTab) => {
    setTab(newTab);
    setCurrentPage(1);

    const newStatus = newTab === 'pendentes' ? [4] : [2, 3, 5];
    setStatus(newStatus);
    handleLoading();
    await handleGetTransactions({ statuses: newStatus, types, page: 1, pageSize });
    handleCloseLoading();
  };

  const handleOpenMenu = (event, transaction) => {
    setMenuAnchor(event.currentTarget);
    setSelectedTransaction(transaction);
  };

  const handleCloseMenu = () => {
    setMenuAnchor(null);
    setSelectedTransaction(null);
  };

  const handleGetTransactions = async ({ statuses, types, page, pageSize }) => {
    const response = await getTransactions({ statuses, types, page, pageSize });
    if (response.status) {
      setTransactions(response.data.transactions.items);
      setHasMoreItems(response.data.transactions.hasMoreItems);
      setTotalItems(response.data.transactions.totalItems);
    }
  };

  const handleUpdateTransaction = async (transactionId, newStatus) => {
    handleLoading();
    const response = await updateTransaction(transactionId, newStatus);
    handleCloseMenu();
    if(response.status){
      handleGetTransactions({ statuses: status, types, page: currentPage, pageSize });
      if(newStatus === 5){
        toast.success("Sucesso ao cancelar transação");
      }else if(newStatus === 2){
        toast.success("Transação efetuada");
      }
    }else{
      toast.error(response.data);
    }
    handleCloseLoading();
  }

  const handlePageChange = async (_, value) => {
    setCurrentPage(value);
    handleLoading();
    await handleGetTransactions({ statuses: status, types, page: value, pageSize });
    handleCloseLoading();
  };

  const applyFilters = async () => {
    handleLoading();
    await handleGetTransactions({ statuses: status, types, page: currentPage, pageSize });
    handleCloseLoading();
  };

  useEffect(() => {
    if (isMounted.current) {
      isMounted.current = false;
      handleLoading();
      handleGetTransactions({ statuses: status, types, page: currentPage, pageSize }).then(() => {
        handleCloseLoading();
      });
    }
  }, []);

  return (
    <>
      <Stack direction={'row'} display={'flex'} justifyContent={'space-between'}>
        <Typography variant="h5" fontWeight={600} color="initial">Saques</Typography>
      </Stack>
      <Divider sx={{ my: 1 }} />

      <Tabs value={tab} onChange={handleTabChange} sx={{ mb: 2 }}>
        <Tab label="Pendentes" value="pendentes" />
        <Tab label="Histórico" value="historico" />
      </Tabs>

      {/*<Stack spacing={2} direction={isMobile ? 'column' : 'row'}>
        <FormControl fullWidth size="small">
          <InputLabel>Status</InputLabel>
          <Select multiple value={status} onChange={(e) => setStatus(e.target.value)} label="Status">
            {tab === 'pendentes' && <MenuItem value={4}>Aguardando Aprovação</MenuItem>}
            {tab === 'historico' && (
              <>
                <MenuItem value={2}>Finalizada</MenuItem>
                <MenuItem value={3}>Falha</MenuItem>
                <MenuItem value={5}>Cancelada</MenuItem>
              </>
            )}
          </Select>
        </FormControl>

        <Button variant="contained" color="primary" size="small" onClick={applyFilters} sx={{ color: '#fff' }}>
          Filtrar
        </Button>
      </Stack>*/}

      <Stack direction={isMobile ? 'column' : 'row'} sx={{ mt: 2, flexGrow: 1, bgcolor: 'background.paper' }}>
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
          <TableContainer sx={{ maxHeight: '60vh' }}>
            <Table stickyHeader aria-label="sticky table">
              <TableHead>
                <TableRow>
                  <TableCell>Data</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Valor</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Processamento</TableCell>
                  <TableCell>Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.length > 0 ? (
                  transactions.map((transaction, index) => (
                    <TableRow key={index}>
                      <TableCell>{currentDateFormatedDDMMYYY(transaction.createdAt)}</TableCell>
                      <TableCell>{transaction.user.name}</TableCell>
                      <TableCell>R$ {formatCurrency((`${transaction?.liquid * 100}`))}</TableCell>
                      <TableCell>
                        {transaction.status === 0 && (<Chip size="small" label="Pendente" color="warning" />)}
                        {transaction.status === 1 && (<Chip size="small" label="Aguardando liberação" color="warning" />)}
                        {transaction.status === 2 && (<Chip sx={{color: '#FFF'}} size="small" label="Finalizado" color="success" />)}
                        {transaction.status === 3 && (<Chip size="small" label="Falhou" color="error" />)}
                        {transaction.status === 4 && (<Chip size="small" label="Aguardando aprovação" color="warning" />)}
                        {transaction.status === 5 && (<Chip size="small" label="Cancelado" color="error" />)}
                      </TableCell>
                      <TableCell>{transaction?.processedAt && currentDateFormatedDDMMYYY(transaction.processedAt)}</TableCell>
                      <TableCell>
                        {(transaction.status === 4 || transaction.status === 0) && (
                          <IconButton onClick={(e) => handleOpenMenu(e, transaction)}>
                            <MoreVert />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography variant="h6" color="initial">Não há transações</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleCloseMenu}>
            <MenuItem onClick={() => handleUpdateTransaction(selectedTransaction?.id, 2)}>Aprovar</MenuItem>
            <MenuItem onClick={() => handleUpdateTransaction(selectedTransaction?.id, 5)}>Desaprovar</MenuItem>
          </Menu>

          {totalItems > pageSize && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, mb: 3 }}>
              <Pagination
                count={Math.ceil(totalItems / pageSize)}
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
                shape="rounded"
                size={!isMobile ? 'large' : 'medium'}
                showFirstButton
                showLastButton
                sx={{ '& .MuiPaginationItem-root': { color: '#000' }, '& .MuiPaginationItem-root.Mui-selected': { color: '#FFF' } }}
              />
            </Box>
          )}
        </Paper>
      </Stack>
    </>
  );
}