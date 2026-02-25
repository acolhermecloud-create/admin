import React, { useEffect, useRef, useState } from 'react';
import { Typography, Divider, Grid, TextField, Stack } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useUser } from '@/context/UserContext';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-toastify';
import { validateCNPJ, validateCPF, validateEmail } from '@/utils/functions';

const PersonalInfoForm = () => {

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const [loggedUser, setLoggedUser] = useState();

  const [isLoading, setIsLoading] = useState(false);

  const isMounted = useRef(true);
  const { update } = useUser();
  const { getToken, handleSetToken } = useAuth();


  const makeValidation = () => {
    if (!name || name === '') {
      toast.error('Informe o nome corretamente');
      return false;
    }

    if (!email || email === '' || !validateEmail(email)) {
      toast.error('Informe um e-mail válido');
      return false;
    }

    if (!documentId || documentId === '') {
      toast.error('Informe um CPF/CNPJ válido');
      return false;
    }

    if (documentId.length === 11) {
      if (!validateCPF(documentId)) {
        toast.error('Informe um CPF válido');
        return false;
      }
    } else if (documentId.length === 14) {
      if (!validateCNPJ(documentId)) {
        toast.error('Informe um CNPJ válido');
        return false;
      }
    }

    if (!phone || phone === '') {
      toast.error('Informe um Telefone válido');
      return false;
    }

    return true;
  }

  const handleUpdate = async () => {

    const validation = makeValidation();
    if (!validation) return;
    setIsLoading(true);

    const resUpdateUser = update(id, name, email, documentId, phone);

    const response = await Promise.all([resUpdateUser]);

    if (response[0].status) {
      let updatedUser = loggedUser;
      updatedUser.name = name;
      updatedUser.email = email;
      updatedUser.documentId = documentId;
      updatedUser.phone = phone;
      handleSetToken(updatedUser);
      toast.success('Atualizado com sucesso');
    }
    setIsLoading(false);
  }

  useEffect(() => {
    if (isMounted.current) {
      isMounted.current = false;
      const loggedData = getToken();

      if(!loggedData) return;

      setId(loggedData.id);
      setName(loggedData.name);
      setDocumentId(loggedData.documentId);
      setEmail(loggedData.email);
      setPhone(loggedData.phone);
      setLoggedUser(loggedData);
    }
  }, [getToken]);

  return (
    <div>
      <Typography variant="h5" color="initial">Minhas informações</Typography>

      <Divider sx={{ mt: 2, mb: 2 }} textAlign="left">
        <Typography variant="subtitle2" fontWeight={300} color="primary">Dados pessoais</Typography>
      </Divider>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            size="small"
            required
            id="txt-name"
            label="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            size="small"
            required
            id="txt-documentid"
            label="CPF/CNPJ"
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
          />
        </Grid>

        <Grid item xs={12} md={6} mt={2}>
          <TextField
            fullWidth
            size="small"
            required
            id="txt-email"
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Grid>

        <Grid item xs={12} md={6} mt={2}>
          <TextField
            fullWidth
            size="small"
            required
            id="txt-phone"
            label="Telefone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </Grid>
      </Grid>

      <Stack mt={2} direction={'row'} justifyContent={'end'}>
        <LoadingButton onClick={handleUpdate} loading={isLoading} variant="outlined">
          Salvar
        </LoadingButton>
      </Stack>
    </div>
  );
};

export default PersonalInfoForm;
