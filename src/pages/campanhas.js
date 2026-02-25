'use client'
import { useCampaign } from "@/context/CampaignContext";
import { useLeverageRequest } from "@/context/LeverageRequestContext";
import { useLoading } from "@/context/LoadingContext";
import { currentDateFormatedDDMMYYY, currentDateFormatedDDMMYYYHH, formatCurrency, getTotalDonations, truncateText } from "@/utils/functions";
import { Close, Info } from "@mui/icons-material";
import {
  Box, Button, Chip, Divider, FormControl, FormControlLabel, FormGroup, InputLabel, MenuItem, Modal, Pagination, Paper, Select, Stack, Switch, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography, useMediaQuery
} from "@mui/material";
import { useTheme } from '@mui/material/styles';
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

export default function Campanhas() {

  const isMounted = useRef(true);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const { handleGetCampaigns, changeStatusCampaign, changeListingCampaign } = useCampaign();

  const { handleLoading, handleCloseLoading } = useLoading();

  const [campaigns, setCampaigns] = useState([]);
  const [hasMoreItems, setHasMoreItems] = useState(false);
  const [totalItems, setTotalItems] = useState(0);

  const [id, setId] = useState();
  const [status, setStatus] = useState();
  const [reason, setReason] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Definindo os estados para os filtros
  const [nameFilter, setNameFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState(null);

  const handleNameChange = (e) => {
    setCurrentPage(1)
    setNameFilter(e.target.value);
  }
  const handleStartDateChange = (e) => {
    setCurrentPage(1)
    setStartDate(e.target.value);
  }
  const handleEndDateChange = (e) => {
    setCurrentPage(1)
    setEndDate(e.target.value);
  }
  const handleStatusChange = (e) => {
    setCurrentPage(1)
    setStatusFilter(e.target.value);
  }

  const topRef = useRef(null);

  const [openChangeStatusModal, setOpen] = useState(false);
  const handleOpen = (id, status) => {
    setId(id);
    setStatus(status);
    setOpen(true);
  }
  const handleCloseChangeStatusModal = () => setOpen(false);

  const getCampaigns = async ({ startDate = null, endDate = null, status = null, name = null, page, size }) => {

    const response = await handleGetCampaigns({ startDate, endDate, name, status, page, pageSize: size });

    if (response.status) {
      const updatedCampaigns = response.data.items.map(campaign => {
        const { totalInCents, totalSupporters, supporters } = getTotalDonations(campaign.donations);
        return { ...campaign, totalInCents, totalSupporters, supporters };
      });

      setCampaigns(updatedCampaigns);
      setHasMoreItems(response.data.hasMoreItems);
      setTotalItems(response.data.totalItems);
    }
  };

  const handleChangeStatusCampaign = async () => {
    handleLoading();
    const response = await changeStatusCampaign(id, status, reason);

    if (response.status) {
      handleCloseChangeStatusModal();
      setCampaigns(prevCampaigns =>
        prevCampaigns.map(campaign =>
          campaign.id === id ? { ...campaign, status } : campaign
        )
      );
      toast.success('Status atualizado');
    } else {
      toast.error('Não foi possível atualizar o status');
    }

    handleCloseLoading();
  };

  const handleChangeListingCampaign = async (index) => {
    const updatedCampaigns = [...campaigns];
    const listing = updatedCampaigns[index].listing == null ? false : !updatedCampaigns[index].listing;

    updatedCampaigns[index].listing = listing;
    setCampaigns(updatedCampaigns);

    await changeListingCampaign(updatedCampaigns[index].id, listing);
  }

  const handlePageChange = async (_, value) => {
    setCurrentPage(value);
    handleLoading();
    await getCampaigns({
      startDate,
      endDate,
      name: nameFilter,
      status: statusFilter,
      page: value,
      size: pageSize
    });
    handleCloseLoading();
  };

  const applyFilters = async () => {
    handleLoading();

    await getCampaigns({
      startDate,
      endDate,
      name: nameFilter,
      status: statusFilter,
      page: currentPage,
      size: pageSize
    });
    handleCloseLoading();
  };

  useEffect(() => {
    if (isMounted.current) {
      isMounted.current = false;
      handleLoading();
      getCampaigns({ page: 1, pageSize }).then(() => {
        handleCloseLoading();
      });
    }
  }, []);


  const frontendClient = process.env.NEXT_PUBLIC_CLIENT_FRONTEND;

  return (
    <>
      <Typography variant="h5" fontWeight={600} color="initial">Campanhas</Typography>
      <Typography sx={{ pt: 2, mb: 2 }} variant="body2" color="initial">Busque e filtre campanhas!</Typography>
      <Divider sx={{ my: 2 }} />

      <Stack spacing={2} direction={isMobile ? 'column' : 'row'}>
        {/* Filtro Nome */}
        <TextField
          label="Nome"
          variant="outlined"
          value={nameFilter}
          onChange={handleNameChange} // Aqui você precisa usar o handler correto
          fullWidth
          size="small"
        />


        {/* Filtro Data de Início */}
        <TextField
          label="Data de criação Início"
          type="date"
          variant="outlined"
          value={startDate}
          onChange={handleStartDateChange}
          fullWidth
          size="small"
          InputLabelProps={{
            shrink: true,
          }}
        />

        {/* Filtro Data Final */}
        <TextField
          label="Data criação Final"
          type="date"
          variant="outlined"
          value={endDate}
          onChange={handleEndDateChange}
          fullWidth
          size="small"
          InputLabelProps={{
            shrink: true,
          }}
        />

        {/* Filtro Status */}
        <FormControl fullWidth size="small">
          <InputLabel id="status-label">Por Status</InputLabel>
          <Select
            labelId="status-label"
            value={statusFilter}
            onChange={handleStatusChange}
            label="Por Status"
          >
            <MenuItem value={null}>Todos</MenuItem>
            <MenuItem value={0}>Ativa</MenuItem>
            <MenuItem value={1}>Canceladas</MenuItem>
            <MenuItem value={3}>Rejeitada</MenuItem>
            <MenuItem value={4}>Finalizada</MenuItem>
            <MenuItem value={5}>Inativa</MenuItem>
          </Select>
        </FormControl>

        {/* Botão para aplicar os filtros */}
        <Button
          variant="contained"
          color="primary"
          size="small"
          onClick={applyFilters}
          sx={{ color: '#fff' }}
        >
          Filtrar
        </Button>
      </Stack>


      <Stack
        direction={isMobile ? 'column' : 'row'} // Altera a direção do layout
        sx={{ mt: 2, flexGrow: 1, bgcolor: 'background.paper', height: 'auto' }}
      >
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
          <TableContainer sx={{ maxHeight: '50vh' }}>
            <Table stickyHeader aria-label="sticky table">
              <TableHead>
                <TableRow>
                  <TableCell>Campanha</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Meta</TableCell>
                  <TableCell>Arrecadado</TableCell>
                  <TableCell>N° Apoiadores</TableCell>
                  <TableCell>Criada em</TableCell>
                  <TableCell>Prazo final</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Exibir?</TableCell>
                  <TableCell>Desc. Status</TableCell>
                  <TableCell>Para quem?</TableCell>
                  <TableCell>Opções</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>

                {campaigns.length > 0 ? (
                  campaigns.map((campaign, index) => (
                    <TableRow key={index}>
                      <TableCell component="th">
                        <Link
                          target="_blank"
                          href={`${frontendClient}/vaquinha/${campaign.slug}`}>{truncateText(campaign.title, 25)}</Link>
                      </TableCell>
                      <TableCell>{campaign?.creator?.name}</TableCell>
                      <TableCell>R${formatCurrency(`${campaign.financialGoal}`)}</TableCell>
                      <TableCell>R${formatCurrency(`${campaign.totalInCents}`)}</TableCell>
                      <TableCell>{campaign.totalSupporters}</TableCell>
                      <TableCell>{currentDateFormatedDDMMYYY(campaign.createdAt)}</TableCell>
                      <TableCell>{currentDateFormatedDDMMYYY(campaign.deadline)}</TableCell>
                      <TableCell>
                        {campaign.status === 0 && (<Chip sx={{ color: '#fff' }} size="small" label="Ativa" color="success" />)}
                        {campaign.status === 1 && (<Chip sx={{ color: '#fff' }} size="small" label="Cancelada" color="error" />)}
                        {campaign.status === 3 && (<Chip size="small" label="Rejeitada" color="error" />)}
                        {campaign.status === 4 && (<Chip size="small" label="Finalizada" color="info" />)}
                        {campaign.status === 5 && (<Chip size="small" label="Inativa" color="warning" />)}
                      </TableCell>
                      <TableCell>
                        <FormGroup>
                          <FormControlLabel control={
                            <Switch
                              onChange={() => handleChangeListingCampaign(index)}
                              checked={campaign?.listing ?? true} />}
                            label="" />
                        </FormGroup>
                      </TableCell>
                      <TableCell>
                        {campaign?.reason}
                      </TableCell>
                      <TableCell>
                        {campaign.campaignisForWho === 0 && (<Chip size="small" variant="outlined" label="Proprio usuário" />)}
                        {campaign.campaignisForWho === 1 && (<Chip size="small" label="Pessoa da familia" />)}
                        {campaign.campaignisForWho === 2 && (<Chip size="small" label="Para pet" />)}
                        {campaign.campaignisForWho === 3 && (<Chip size="small" label="Para um amigo" />)}
                        {campaign.campaignisForWho === 4 && (<Chip size="small" label="Para uma empresa ou instituição" />)}
                      </TableCell>
                      <TableCell>
                        <Stack direction={'row'} spacing={1}>
                          {(campaign.status === 0 || campaign.status === 2) && (
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              sx={{ flex: 1 }}
                              onClick={() => handleOpen(campaign.id, 3)}
                            >Rejeitar</Button>
                          )}
                          {(campaign.status !== 0 && campaign.status !== 2) && (

                            <Button
                              variant="outlined"
                              color="success"
                              size="small"
                              sx={{ flex: 1 }}
                              onClick={() => handleOpen(campaign.id, 0)}
                            >Ativar</Button>

                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={11} align="center">
                      <Typography variant="h6" color="initial">Não há campanhas</Typography>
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
                  '& .MuiPaginationItem-root.Mui-selected': {
                    color: '#FFF' // Cor do número selecionado
                  },
                  '& .MuiPaginationItem-root': {
                    // Cor do número não selecionado
                    color: '#000'
                  }
                }}
              />

            </Box>
          )}
        </Paper>

        <Modal
          open={openChangeStatusModal}
          onClose={handleCloseChangeStatusModal}
        >
          <Box sx={style}>
            <Typography variant="subtitle1" display={'flex'} alignItems={'center'} component="h2">
              <Info color="info" /> &nbsp;Deixe um motivo pela alteração de status abaixo
            </Typography>
            <Divider />
            <Stack mt={2}>
              <TextField
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                label="Motivo" variant="outlined" multiline minRows={2}
                placeholder="Deixem em branco se necessário..." />
            </Stack>
            <Stack spacing={2} direction={'row'} display={'flex'} justifyContent={'center'} mt={3}>
              <Button
                size='small'
                color="error"
                onClick={handleCloseChangeStatusModal}
                variant="contained"
                sx={{ marginTop: 1, color: theme.palette.light.main }}>
                Cancelar
              </Button>
              <Button
                size='small'
                color="success"
                onClick={handleChangeStatusCampaign}
                variant="contained"
                sx={{ marginTop: 1, color: theme.palette.light.main }}>
                Confirmar
              </Button>
            </Stack>
          </Box>
        </Modal>
      </Stack>
    </>
  );
}

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 1,
};