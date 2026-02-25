'use client'
import { useLeverageRequest } from "@/context/LeverageRequestContext";
import { useLoading } from "@/context/LoadingContext";
import { truncateText } from "@/utils/functions";
import { Box, Button, Chip, Divider, Pagination, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from '@mui/material/styles';
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

export default function Alavancagem() {

  const isMounted = useRef(true);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const { listLeverageRequests, leverageChangeStatus } = useLeverageRequest();

  const { handleLoading, handleCloseLoading } = useLoading();

  const [leverages, setLeverages] = useState([]);
  const [hasMoreItems, setHasMoreItems] = useState(false);
  const [totalItems, setTotalItems] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const topRef = useRef(null);

  const handleListLeverageRequests = async (page, size) => {
    handleLoading();
    const response = await listLeverageRequests(page, size);
    if (response.status) {
      setLeverages(response.data.leverages.items);
      setHasMoreItems(response.data.leverages.hasMoreItems);
      setTotalItems(response.data.leverages.totalItems);
    }
    handleCloseLoading();
  }

  const handleLeverageChangeStatus = async (id, status) => {
    handleLoading();

    const response = await leverageChangeStatus(id, status);
    console.log(response)
    if (response.status) {
      toast.success('Status atualizado');
      handleListLeverageRequests(1, pageSize);
    } else {
      toast.error(`${response?.data.Message ?? response?.statusText}`);
    }
    handleCloseLoading();
  }

  const handlePageChange = (_, value) => {
    setCurrentPage(value);
    handleListLeverageRequests(value, pageSize); // Carregar dados da nova página
  };

  useEffect(() => {
    if (isMounted.current) {
      isMounted.current = false;
      handleListLeverageRequests(1, pageSize);
    }
  }, [])


  const frontendClient = process.env.NEXT_PUBLIC_CLIENT_FRONTEND;

  return (
    <>
      <Typography variant="h5" fontWeight={600} color="initial">Alavancagem</Typography>
      <Divider />
      <Typography sx={{ py: 2 }} variant="body2" color="initial">Solicitações de alavancagem de campanhas</Typography>
      <Stack
        direction={isMobile ? 'column' : 'row'} // Altera a direção do layout
        sx={{ mt: 2, flexGrow: 1, bgcolor: 'background.paper', height: 'auto' }}
      >
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
          <TableContainer sx={{ maxHeight: 440 }}>
            <Table stickyHeader aria-label="sticky table">
              <TableHead>
                <TableRow>
                  <TableCell>Campanha</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Telefone</TableCell>
                  <TableCell>Plano</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Opções</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>

                {leverages.length > 0 ? (
                  leverages.map((leverage, index) => (
                    <TableRow key={index}>
                      <TableCell component="th">
                        <Link
                          target="_blank"
                          href={`${frontendClient}/vaquinha/${leverage.campaign.slug}`}>{truncateText(leverage.campaign.title, 25)}</Link>
                      </TableCell>
                      <TableCell>{leverage.user.name}</TableCell>
                      <TableCell>{leverage.phone}</TableCell>
                      <TableCell>{leverage.plan.title}</TableCell>
                      <TableCell>
                        {leverage.leverageStatus === 0 && (<Chip size="small" label="Aguardando" color="warning" />)}
                        {leverage.leverageStatus === 1 && (<Chip size="small" label="Rejeitado" color="error" />)}
                        {leverage.leverageStatus === 2 && (<Chip sx={{ color: '#fff' }} size="small" label="Aprovado" color="success" />)}
                      </TableCell>
                      <TableCell>
                        {leverage.leverageStatus === 0 && (
                          <Stack direction={'row'} spacing={1}>
                            <Button
                              variant="outlined"
                              color="success"
                              size="small"
                              sx={{ flex: 1 }}
                              onClick={() => handleLeverageChangeStatus(leverage.id, 2)}
                            >Aprovar</Button>
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              sx={{ flex: 1 }}
                              onClick={() => handleLeverageChangeStatus(leverage.id, 1)}
                            >Rejeitar</Button>
                          </Stack>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography variant="h6" color="initial">Não há solicitações de alavancagem</Typography>
                    </TableCell>
                  </TableRow>
                )}

              </TableBody>
            </Table>
          </TableContainer>
          {totalItems > pageSize && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, mb: 3 }}>
              <Pagination
                count={Math.ceil(totalItems / pageSize)} // Calcula o número total de páginas
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
                shape="rounded"
                size={!isMobile ? 'large' : 'medium'}
                showFirstButton
                showLastButton
                hidePrevButton
                hideNextButton
                sx={{
                  '& .Mui-selected': { color: '#FFF' } // Cor do número selecionado
                }}
              />
            </Box>
          )}
        </Paper>
      </Stack>
    </>
  );
}
