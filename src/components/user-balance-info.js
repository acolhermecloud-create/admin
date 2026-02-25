import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/utils/functions";
import { ArrowRight, CardGiftcard, Login, MonetizationOn } from "@mui/icons-material";
import { Button, Divider, Grid2, Link, Stack, Tooltip, Typography } from "@mui/material";
import { useTheme } from '@mui/material/styles';
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const UserBalanceInfo = ({ balanceReleasedWithdraw, userDigitalStickersState, userDigitalStickersUsageState, setLoggedUser }) => {

  const pathname = usePathname();
  const theme = useTheme();

  const [userStickersCount, setUserStickerCount] = useState(0);

  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    setLoggedUser(null);
    window.location.href = '/';
  }

  const handleGoToMyAccount = () => {
    window.location.href = '/minha-conta';
  }

  useEffect(() => {
    if (userDigitalStickersState && userDigitalStickersUsageState) {
      const kaixinhas = userDigitalStickersState.digitalStickers;
      let stickersQtdTotal = 0;
      kaixinhas.forEach(kaixinha => {
        if (kaixinha.status === 1) {
          stickersQtdTotal += kaixinha.quantity;
        }
      });

      const kaixinhasUsage = userDigitalStickersUsageState.digitalStickers;
      kaixinhasUsage.forEach(kaixinha => {
        stickersQtdTotal -= kaixinha.quantity;
      });
      setUserStickerCount(stickersQtdTotal);
    }
  }, [userDigitalStickersState, userDigitalStickersUsageState])

  return (
    <Stack direction={'column'} width={'100%'}>
      <Stack pb={1} direction="row" justifyContent="center" alignItems="center" spacing={2}> {/* Adicionando spacing */}
        <Tooltip title="Seu saldo">
          <Stack direction="row" alignItems="center" spacing={1}> {/* Removendo flex: 1 */}
            <MonetizationOn sx={{ width: 26, height: 26 }} color="success" fontSize="small" />
            <Stack>
              <Typography variant="body2" fontSize={{ sm: '0.875rem', xs: '1rem' }} color="initial">
                R$ {formatCurrency(`${balanceReleasedWithdraw?.liquid}`)}
              </Typography>
              <Link href="#">
                <Typography fontSize={{ xs: '0.6rem', sm: '0.675rem' }} color="initial">
                  seu saldo
                </Typography>
              </Link>
            </Stack>
            <Divider orientation="vertical" flexItem /> {/* flexItem para ajustar altura do Divider */}
          </Stack>
        </Tooltip>
        <Tooltip title="Suas kaixinhas">
          <Stack direction="row" alignItems="center" spacing={1}> {/* Removendo flex: 1 */}
            <CardGiftcard sx={{ width: 26, height: 26 }} color="primary" fontSize="small" />
            <Stack direction="column" alignItems="center">
              <Typography variant="body2" fontSize={{ sm: '0.875rem', xs: '1rem' }} color="initial">
                {userStickersCount} KA
              </Typography>
              <Link href="/loja/adesivo-digital">
                <Typography fontSize={{ xs: '0.6rem', sm: '0.675rem' }} color="initial">
                  comprar kaixinhas
                </Typography>
              </Link>
            </Stack>
          </Stack>
        </Tooltip>
      </Stack>

      <>
        <Divider />
        {/* Adicione mais informações conforme necessário */}
        <Grid2 container spacing={2}>
          {pathname !== '/minha-conta' && (
            <Grid2 size={9}>
              <Button
                size='small'
                fullWidth
                onClick={handleGoToMyAccount} variant="contained"
                sx={{ marginTop: 1, color: theme.palette.light.main }}>
                Ver minha conta
              </Button>
            </Grid2>
          )}
          <Grid2 size={pathname === '/minha-conta' ? 12 : 2}>
            <Button
              size='small'
              fullWidth
              color="error"
              onClick={handleLogout}
              variant="outlined"
              sx={{ marginTop: 1, color: theme.palette.light.main }}>
              {pathname === '/minha-conta' && (<Typography variant="body2" color="error" sx={{ mr: 1 }}>Sair</Typography>)}
              <Login sx={{ width: 22, height: 22 }} color="error" />
            </Button>
          </Grid2>
        </Grid2>
      </>

    </Stack>
  );
}