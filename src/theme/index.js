import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#ff6701",
      secondary: "#6d5a4e",
      opaque: 'rgba(0, 0, 0, 0.8)',
    },
    secondary: {
      main: "#6d5a4e",
    },
    light: {
      main: '#FFF',
      secondary: '#e3e3e3',
      disabled: '#F4F5F8',
      opaque: '#8a8a8a',
    },
    dark: {
      main: '#000',
      text: '#252839',
    },
    success: {
      main: '#4BB543'
    },
    error: {
      main: '#ff3333'
    },
    warning: {
      main: '#ffcc00'
    }
  },
  typography: {
    fontFamily: "Poppins, Arial, sans-serif", // Fonte padrão para o texto
    h1: { fontFamily: "Inter, Arial, sans-serif" },
    h2: { fontFamily: "Inter, Arial, sans-serif" },
    h3: { fontFamily: "Inter, Arial, sans-serif" },
    h4: { fontFamily: "Inter, Arial, sans-serif" },
    h5: { fontFamily: "Inter, Arial, sans-serif" },
    h6: { fontFamily: "Inter, Arial, sans-serif" },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none'
        },
      },
    },
    MuiInput: {
      styleOverrides: {
        root: {
          fontFamily: 'Inter, Arial, sans-serif', // Aplica a fonte Inter
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontFamily: 'Inter, Arial, sans-serif', // Aplica a fonte Inter
        },
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          fontFamily: 'Inter, Arial, sans-serif', // Aplica a fonte Inter
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          fontFamily: 'Inter, Arial, sans-serif', // Aplica a fonte Inter
        },
      },
    },
  },
});

export default theme;
