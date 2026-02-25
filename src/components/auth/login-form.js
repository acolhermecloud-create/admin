import { useAuth } from "@/context/AuthContext";
import { useUser } from "@/context/UserContext";
import { validateEmail, validateStrongPassword } from "@/utils/functions";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { LoadingButton } from "@mui/lab";
import {
  Box,
  Button, Checkbox, Divider,
  FormControl, FormControlLabel,
  IconButton, InputAdornment,
  InputLabel, Link, OutlinedInput,
  Stack, TextField, Typography
} from "@mui/material";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import logo from "./../../assets/images/logo0.png";

export default function LoginForm({ handleMode }) {

  const router = useRouter();
  const { returnUrl } = router.query;

  const [returnParam, setReturnParam] = useState();

  const [isLoading, setIsLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const { setUser } = useUser();
  const { login, handleSetToken } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [stayConnected, setStayConnected] = useState(false);

  // Verifica se o usuário optou por continuar conectado no carregamento do componente
  useEffect(() => {
    const stayConnectedValue = localStorage.getItem(`STAY_CONNECTED_${process.env.NEXT_PUBLIC_APP_NAME}`);
    if (stayConnectedValue) {
      setStayConnected(JSON.parse(stayConnectedValue));  // Converte de string para boolean
    }
  }, []);

  const handleMouseUpPassword = (event) => {
    event.preventDefault();
  };

  const handleLogin = async () => {

    if (!email || email === '' || !validateEmail(email)) {
      toast.error('Informe um e-mail válido');
      return;
    }

    if (!password || password === '') {
      toast.error('Informe uma senha válida');
      return;
    }

    setIsLoading(true);
    const response = await login(email, password);
    
    if (response.status) {
      toast.success('Login bem sucedido!');
      const userAuthData = response.data;

      setUser(userAuthData);
      handleSetToken(userAuthData);
      clearFields();

      console.log('returnParam', returnParam)
      if (returnParam) {
        window.location.href = returnParam;
      } else {
        window.location.href = '/';
      }
    } else {
      toast.error(response.data.Message);
    }
    setIsLoading(false);
  }

  const handleStayConnected = (e) => {
    const stayConnectedValue = e.target.checked;
    setStayConnected(stayConnectedValue);  // Atualiza o estado local
    localStorage.setItem(`STAY_CONNECTED_${process.env.NEXT_PUBLIC_APP_NAME}`, JSON.stringify(stayConnectedValue));
  }

  const clearFields = () => {
    setEmail('');
    setPassword('');
  }

  useEffect(() => {
    console.log(returnUrl)
    setReturnParam(returnUrl);
  }, [returnUrl])

  return (
    <Stack>
      <Box sx={{display: 'flex', direction: 'row', justifyContent: 'center'}}>
        <img src={logo.src} alt="logo" width={180} />
      </Box>
      <Stack 
        display={'flex'} alignContent={'center'}
        pt={4} spacing={3} sx={{width: '320px', maxWidth: '100%'}}>
        <TextField
          fullWidth
          label="Email"
          type="email"
          variant="outlined"
          value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <FormControl fullWidth sx={{ m: 1 }} variant="outlined">
          <InputLabel htmlFor="outlined-adornment-password">Senha</InputLabel>
          <OutlinedInput
            fullWidth
            placeholder="Digite sua senha aqui"
            disabled={isLoading}
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  aria-label={
                    showPassword ? 'ocultar senha' : 'exibir senha'
                  }
                  onClick={handleClickShowPassword}
                  onMouseDown={handleMouseDownPassword}
                  onMouseUp={handleMouseUpPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
            label="Senha"
          />
        </FormControl>
      </Stack>
      {/*
      <Stack direction={'row'} py={2} spacing={2} alignItems={'center'}>
        <FormControlLabel
          control={<Checkbox
            onChange={handleStayConnected}
            size="small"
            sx={{ '& .MuiSvgIcon-root': { fontSize: 18 } }}
            checked={stayConnected} // Usa o valor de `stayConnected` armazenado no estado
          />}
          label={<Typography variant="body2">Continuar conectado</Typography>}
        />
        <Link href="#"><Typography variant="body2" color="primary">Esqueci minha senha</Typography></Link>
      </Stack>
      */}
      <Stack pt={1}>
        <LoadingButton
          loading={isLoading}
          onClick={handleLogin}
          variant="contained"
          fullWidth
          sx={{
            bgcolor: 'primary.main',
            color: 'white',
            py: 1,
            fontSize: '1rem',
            textTransform: 'none',
            '&:hover': {
              bgcolor: 'primary.dark',
            },
          }}
        >
          Entrar
        </LoadingButton>
      </Stack>
    </Stack>
  );
}
