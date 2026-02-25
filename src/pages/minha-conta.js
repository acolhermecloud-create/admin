import {
  Alert,
  Avatar, Box, Button, Container, Divider,
  Grid,
  Grid2,
  Link, List, ListItem, ListItemText, Modal, Popover, Stack,
  Tab, Tabs, TextField, Typography, useMediaQuery
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useTheme } from '@mui/material/styles';
import { ChangeCircle, Close, DeleteForeverOutlined, InsertPhotoOutlined, PhotoCameraOutlined } from "@mui/icons-material";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-toastify";
import { useUser } from "@/context/UserContext";
import styled from "@emotion/styled";
import { useLoading } from "@/context/LoadingContext";
import PersonalInfoForm from "@/components/myAccount/PersonalInfoForm";
import { usePathname } from "next/navigation";
import { validateStrongPassword } from "@/utils/functions";

export default function MyAccount() {

  const pathname = usePathname();
  const isMounted = useRef(true);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // Verifica se é mobile

  const [value, setValue] = useState(0);

  const { getToken, handleSetToken, validateToken } = useAuth();
  const {
    updateAvatar,
    removeAvatar,
    changePassword
  } = useUser();

  const [loggedUser, setLoggedUser] = useState();

  const extensions = ['jpg', 'jpeg', 'png']
  const { handleLoading, handleCloseLoading } = useLoading();

  const handleChange = (_, newValue) => {
    setValue(newValue);
  };

  const [anchorEl, setAnchorEl] = useState(null);

  const [openChangePassword, setOpenChangePassword] = useState(false);
  const handleOpenChangePassword = () => setOpenChangePassword(true);
  const handleCloseChangePassword = () => setOpenChangePassword(false);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [reNewPassword, setReNewPassword] = useState('');

  const [error, setError] = useState('');

  // Função para abrir o popover
  const handlePopoverOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  // Função para fechar o popover
  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  // Verifica se o popover está aberto
  const open = Boolean(anchorEl);

  const handleUpdateAvatar = async (e) => {
    handlePopoverClose();
    const isAllowedDocument = (url) => {
      return /\.(jpg|jpeg|png)$/i.test(url);
    }

    const file = e.target.files[0]
    if (!file) {
      return
    }
    const fileName = file.name;
    const fileExtension = fileName.split('.').pop();

    if (isAllowedDocument(fileExtension)) {
      toast.error('Selecione somente arquivos com as extensões suportadas')
      return
    }

    let formData = new FormData();
    formData.append('file', file);

    handleLoading();

    const response = await updateAvatar(loggedUser.id, formData);
    if (response.status) {
      let updatedUser = loggedUser;
      updatedUser.avatar = response.data;
      handleSetToken(updatedUser);
      toast.success('Foto atualizada');
    } else {
      toast.error('Erro ao atualizar foto, tente novamente mais tarde');
    }
    handleCloseLoading();
  }

  const handleRemoveAvatar = async () => {
    if (loggedUser && loggedUser.avatar !== '') {
      handleLoading();
      handlePopoverClose();
      await removeAvatar();

      let updatedUser = loggedUser;
      updatedUser.avatar = '';
      handleSetToken(updatedUser);
      toast.success('Foto removida');
      handleCloseLoading();
    }
  }

  const handleChangePassword = async () => {

    if (!oldPassword || oldPassword === '') {
      setError('Infome a senha antiga');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!newPassword || newPassword === '') {
      setError('Infome a nova senha');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!reNewPassword || reNewPassword === '') {
      setError('Infome a confirmação da nova senha');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (newPassword !== reNewPassword) {
      setError('As senhas não conferem');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (newPassword === oldPassword) {
      setError('A nova senha não pode ser igual a atual');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!validateStrongPassword(newPassword)) {
      setError('A senha deve conter ao menos uma letra maiúscula');
      setTimeout(() => setError(''), 3000);
      return;
    }

    handleLoading();

    const response = await changePassword(oldPassword, newPassword);

    if (response.status) {
      handleCloseChangePassword();
      toast.success('Senha alterada');
    } else {
      setError(response?.statusText || 'Verifique a senha informada');
      setTimeout(() => setError(''), 3000);
    }

    handleCloseLoading();
  }

  useEffect(() => {
    if (isMounted.current) {
      isMounted.current = false;
      validateToken();
      const loggedData = getToken();
      setLoggedUser(loggedData);
    }
  }, [getToken]);

  return (
    <>
      <Typography variant="h5" fontWeight={600} color="initial">Perfil</Typography>
      <Divider />
      <Stack
        direction={isMobile ? 'column' : 'row'} // Altera a direção do layout
        sx={{ mt: 2, flexGrow: 1, bgcolor: 'background.paper', height: 'auto' }}
      >
        {/* Stack principal para organizar o Avatar e as Tabs em coluna */}
        <Stack direction="column" alignItems="center" spacing={2} sx={{ minWidth: 320, width: isMobile ? '100%' : 200 }}> {/* Largura ajustada no mobile */}
          {/* Avatar e nome */}
          <Stack sx={{ position: 'relative' }} p={1} direction="column" alignItems="center" spacing={1}>
            <Avatar
              alt={loggedUser && loggedUser.name ? loggedUser.name : ''}
              src={loggedUser && loggedUser.avatar !== '' ? loggedUser.avatar : '/assets/images/avatar.png'}
              sx={{ width: 102, height: 102 }}
            />
            <Link href="#" >
              <Box sx={{ position: 'absolute', bottom: 45, right: 20 }}>
                <PhotoCameraOutlined
                  onClick={handlePopoverOpen}
                  color="primary"
                  sx={{
                    p: 0.5,
                    width: 24, height: 24,
                    borderRadius: 5,
                    bgcolor: theme.palette.light.main
                  }} />
              </Box>
            </Link>
            {loggedUser && (
              <Typography textAlign={'center'} variant="body2" fontWeight={500} color="initial">{loggedUser.name}</Typography>
            )}
          </Stack>

          <Stack display={'flex'} alignItems={'center'} justifyContent={'center'}>
            <Button
              size='small'
              fullWidth
              color="primary"
              onClick={handleOpenChangePassword}
              variant="contained"
              sx={{ marginTop: 1, color: theme.palette.light.main }}>
              <Typography variant="body2" sx={{ mr: 1 }}>Alterar senha</Typography>
            </Button>
          </Stack>

          {/* Tabs com orientação alternada */}
          <Tabs
            orientation={isMobile ? "horizontal" : "vertical"} // Alterna orientação
            variant="scrollable"
            value={value}
            onChange={handleChange}
            aria-label="Tabs Perfil"
            sx={{ borderRight: isMobile ? 0 : 1, borderBottom: isMobile ? 1 : 0, borderColor: 'divider', width: '100%' }}
          >
            <Tab label="Dados pessoais" {...a11yProps(0)} sx={{ textTransform: 'none', alignItems: 'flex-start' }} />
          </Tabs>
        </Stack>

        {/* Painéis de conteúdo para cada Tab */}
        <Box sx={{ flexGrow: 1, ml: 2 }}> {/* Este Box permite que o conteúdo ocupe o restante do espaço */}
          <TabPanel value={value} index={0}>
            <PersonalInfoForm />
          </TabPanel>
        </Box>
      </Stack>

      <Modal
        open={openChangePassword}
        onClose={handleCloseChangePassword}
      >
        <Box sx={style}>
          <Stack alignItems={'center'} spacing={2}>
            <TextField
              fullWidth
              size="small"
              id="old-password"
              label="Senha antiga"
              type="password"
              autoComplete="current-password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
            <TextField
              fullWidth
              size="small"
              id="new-password"
              label="Nova senha"
              type="password"
              autoComplete="current-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <TextField
              fullWidth
              size="small"
              id="re-new-password"
              label="Repita a nova senha"
              type="password"
              autoComplete="current-password"
              value={reNewPassword}
              onChange={(e) => setReNewPassword(e.target.value)}
            />
          </Stack>
          {error !== '' && (
            <Stack spacing={2} direction={'row'} display={'flex'} justifyContent={'center'} mt={3}>
              <Alert severity="error">
                <Typography variant="body2">
                  {error}
                </Typography>
              </Alert>
            </Stack>
          )}
          <Stack spacing={2} direction={'row'} display={'flex'} justifyContent={'center'} mt={3}>
            <Button
              size='small'
              color="error"
              onClick={handleCloseChangePassword}
              variant="contained"
              endIcon={<Close sx={{ width: 22, height: 22 }} color="light" />}
              sx={{ marginTop: 1, color: theme.palette.light.main }}>
              Cancelar
            </Button>
            <Button
              size='small'
              color="success"
              onClick={handleChangePassword}
              variant="contained"
              endIcon={<ChangeCircle sx={{ width: 32, height: 22 }} color="light" />}
              sx={{ marginTop: 1, color: theme.palette.light.main }}>
              Alterar
            </Button>
          </Stack>
        </Box>
      </Modal>

      {/* Popover com as opções */}
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handlePopoverClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <List sx={{ minWidth: 180 }}>
          <ListItem button onClick={() => console.log('Adicionar Foto')}>
            <ListItemText
              primary={
                <Box
                  sx={{ cursor: 'pointer', width: '100%' }}
                  onClick={() => document.getElementById('file-input').click()}
                >
                  <VisuallyHiddenInput
                    id="file-input"
                    type="file"
                    accept={extensions}
                    onChange={(e) => handleUpdateAvatar(e)}
                    style={{ display: 'none' }} // Oculta o input
                  />
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <InsertPhotoOutlined color="primary" />
                    <Typography variant="body2" color="initial">
                      Trocar foto
                    </Typography>
                  </Stack>
                </Box>
              }
            />
          </ListItem>
          <Divider />
          <ListItem button onClick={handleRemoveAvatar}>
            <ListItemText primary={
              <Box
                sx={{ cursor: 'pointer', width: '100%' }}
              >
                <Stack direction="row" alignItems="center" spacing={1}>
                  <DeleteForeverOutlined color="primary" />
                  <Typography variant="body2" color="initial">
                    Excluir
                  </Typography>
                </Stack>
              </Box>
            } />
          </ListItem>
        </List>
      </Popover>
    </>
  );
}

function a11yProps(index) {
  return {
    id: `vertical-tab-${index}`,
    'aria-controls': `vertical-tabpanel-${index}`,
  };
}

function TabPanel(props) {
  const { children, value, index, position, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3, width: '100%' }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '100%',
  maxWidth: 320,
  bgcolor: 'background.paper',
  boxShadow: 24,
  py: 4,
  px: 2,
  borderRadius: 1
};