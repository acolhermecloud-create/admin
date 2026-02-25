import { LinearProgress, Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

export function ProgressBarWithLabel({ progress }) {
  const theme = useTheme();

  return (
    <Box position="relative" display="flex" flexDirection="column" alignItems="center" width="100%">
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          width: '100%', // Ajuste para garantir que a barra se encaixe bem no layout
          height: 8,
          borderRadius: 4,
          backgroundColor: '#e0e0e0', // Cor de fundo clara para melhor contraste
          '& .MuiLinearProgress-bar': {
            backgroundColor: theme.palette.primary.main, // Cor laranja para a barra de progresso
          },
        }}
      />
      <Box
        position="absolute"
        top="-25px"
        right="20px" // Alinha a porcentagem à direita
        transform="translateX(50%)" // Ajusta a posição do texto
      >
        <Typography
          variant="caption"
          sx={{ fontWeight: 400 }}
          color="textPrimary"
        >{`${progress}%`}</Typography>
      </Box>
    </Box>
  );
}
