'use client'
import { useLoading } from "@/context/LoadingContext";
import { useUser } from "@/context/UserContext";
import { currentDateFormatedDDMMYYY } from "@/utils/functions";
import { AddCircle, ChangeCircle, Close, Info, PersonAddAlt, PersonAddAlt1 } from "@mui/icons-material";
import {
  Box, Button, Divider, IconButton, Modal, Pagination, Paper, Stack, Switch, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography, useMediaQuery
} from "@mui/material";
import { useTheme } from '@mui/material/styles';
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

const pageSize = 15;

export default function Usuarios() {

  const isMounted = useRef(true);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const { searchUsers, changeStatus, addAdminUser } = useUser();

  const { handleLoading, handleCloseLoading } = useLoading();

  const [users, setUsers] = useState([]);
  const [hasMoreItems, setHasMoreItems] = useState(false);
  const [totalItems, setTotalItems] = useState(0);

  const [id, setId] = useState();
  const [status, setStatus] = useState();
  const [reason, setReason] = useState('');

  const [currentPage, setCurrentPage] = useState(1);

  // Definindo os estados para os filtros
  const [nameFilter, setNameFilter] = useState('');
  const handleNameChange = (e) => setNameFilter(e.target.value);

  const [openChangeStatusModal, setOpen] = useState(false);
  const handleOpen = (id, status) => {
    setId(id);
    setStatus(status);
    setOpen(true);
  }
  const handleCloseChangeStatusModal = () => setOpen(false);

  const [openAddUser, setOpenAddUser] = useState(false);
  const handleOpenAddUser = () => setOpenAddUser(true);
  const handleCloseAddUser = () => setOpenAddUser(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const getUsers = async ({ name = null, page }) => {
    const response = await searchUsers({ name, type: 1, page, pageSize });

    if (response.status) {
      setUsers(response.data.users.items);
      setHasMoreItems(response.data.users.hasMoreItems);
      setTotalItems(response.data.users.totalItems);
    }
  };

  const handlePageChange = async (_, value) => {
    setCurrentPage(value);
    handleLoading();
    await getUsers({
      name: nameFilter,
      page: value
    });
    handleCloseLoading();
  };

  const applyFilters = async () => {
    handleLoading();

    await getUsers({
      name: nameFilter,
      page: currentPage,
      size: pageSize
    });
    handleCloseLoading();
  };

  const handleChangeStatus = async (id, newStatus) => {
    const response = await changeStatus(id, newStatus);

    if (response.status) {
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === id ? { ...user, status: newStatus } : user
        )
      );
      toast.success('Status alterado');
    } else {
      toast.error('Erro ao alterar status');
    }
  };

  const handleAddUser = async () => {

    const response = await addAdminUser(name, email, password);

    if (response.status) {
      handleCloseAddUser();
      handleLoading();
      getUsers({ page: currentPage, pageSize }).then(() => {
        handleCloseLoading();
      });
    }else{
      toast.error(`${response.data}`);
    }
  }

  useEffect(() => {
    if (isMounted.current) {
      isMounted.current = false;
      handleLoading();
      getUsers({ page: currentPage, pageSize }).then(() => {
        handleCloseLoading();
      });
    }
  }, []);

  return (
    <>
      <Stack direction={'row'} display={'flex'} justifyContent={'space-between'}>
        <Typography variant="h5" fontWeight={600} color="initial">
          Usuários
        </Typography>
        <IconButton sx={{ border: 'solid 1px #ccc', borderRadius: 1 }}
          aria-label="fingerprint" color="success" onClick={handleOpenAddUser}>
          <PersonAddAlt1 color="primary" sx={{ width: 18, height: 18 }} />
        </IconButton>
      </Stack>
      <Typography sx={{ pt: 2, mb: 2 }} variant="body2" color="initial">Busque e filtre usuários!</Typography>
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
                  <TableCell>Nome</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Criado em</TableCell>
                  <TableCell>Desativar/Ativar</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>

                {users.length > 0 ? (
                  users.map((user, index) => (
                    <TableRow key={index}>
                      <TableCell component="th">
                        {user.name}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{currentDateFormatedDDMMYYY(user.createdAt)}</TableCell>
                      <TableCell>
                        <Stack direction={'row'} spacing={1}>
                          <Switch
                            checked={user.status === 0}
                            onChange={() => handleChangeStatus(user.id, !user?.status || user.status === 0 ? 1 : 0)}
                          />

                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      <Typography variant="h6" color="initial">Não há usuários</Typography>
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
                variant="contained"
                sx={{ marginTop: 1, color: theme.palette.light.main }}>
                Cancelar
              </Button>
              <Button
                size='small'
                color="success"
                variant="contained"
                sx={{ marginTop: 1, color: theme.palette.light.main }}>
                Confirmar
              </Button>
            </Stack>
          </Box>
        </Modal>

        <Modal
          open={openAddUser}
          onClose={handleCloseAddUser}
        >
          <Box sx={style}>
            <Stack alignItems={'center'} spacing={2}>
              <TextField
                fullWidth
                size="small"
                id="name"
                label="Nome"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <TextField
                fullWidth
                size="small"
                id="email"
                label="E-mail"
                type="text"
                autoComplete="current-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                fullWidth
                size="small"
                id="new-password"
                label="Senha"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Stack>
            <Stack spacing={2} direction={'row'} display={'flex'} justifyContent={'center'} mt={3}>
              <Button
                size='small'
                color="error"
                onClick={handleCloseAddUser}
                variant="contained"
                endIcon={<Close sx={{ width: 22, height: 22 }} color="light" />}
                sx={{ marginTop: 1, color: theme.palette.light.main }}>
                Cancelar
              </Button>
              <Button
                size='small'
                color="success"
                onClick={handleAddUser}
                variant="contained"
                endIcon={<AddCircle sx={{ width: 32, height: 22 }} color="light" />}
                sx={{ marginTop: 1, color: theme.palette.light.main }}>
                Adicionar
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