import Menu from "@/components/menu";
import { Box, Stack, ThemeProvider } from "@mui/material";
import theme from "./theme";
import Head from "next/head";
import 'react-toastify/dist/ReactToastify.css';

const RootLayout = ({ children }) => {
  return (
    <>
      <ThemeProvider theme={theme}>
        <Head>
          <title>Kaixinha</title>
          <meta name="description" content="Painel admin para gerenciamento do sistema Kaixinha." />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />

          <link rel="icon" href="/favicon.ico" type="image/x-icon" />
        </Head>
        <Menu />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            marginLeft: { md: '250px', xs: 0 }
          }}
        >
          <Stack mx={4}>
            {children}
          </Stack>
        </Box>
      </ThemeProvider>
    </>
  );
};

export default RootLayout;
