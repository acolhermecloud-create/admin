import { Box, Container, ThemeProvider } from "@mui/material";
import theme from "./../theme";
import Head from "next/head";
import 'react-toastify/dist/ReactToastify.css';

const LoginLayout = ({ children }) => {
  return (
    <>
      <ThemeProvider theme={theme}>
        <Head>
          <title>Kaixinha</title>
          <meta name="description" content="Faça login para continuar." />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        </Head>
        <Box
          component="main"
          sx={{
            flexGrow: 1
          }}
        >
          <Container maxWidth="lg" sx={{ px: 1 }}>
            {children}
          </Container>

        </Box>
      </ThemeProvider>
    </>
  );
};

export default LoginLayout;
