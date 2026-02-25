import React, { useEffect, useState } from "react";
import {
  AppBar, Box, Container, Toolbar, Button, IconButton,
  Drawer, List, ListItem, ListItemText, Stack, Avatar, Typography, useMediaQuery,
  Divider, ListItemIcon
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";
import { useRouter } from "next/router";
import Link from "next/link";
import { useTheme } from "@mui/material/styles";
import { useAuth } from "@/context/AuthContext";
import logo from "./../assets/images/logo0.png";
import { truncateText } from "@/utils/functions";
import { Campaign, Engineering, LocalOffer, ManageAccounts, MultipleStop, Paid, Person, Upgrade } from "@mui/icons-material";

export default function Menu() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const [loggedUser, setLoggedUser] = useState();
  const { token, getToken, validateTokenWithOutRedirect, logout } = useAuth();

  useEffect(() => {
    if (token) {
      setLoggedUser(getToken());
    }
  }, [token]);

  useEffect(() => {
    validateTokenWithOutRedirect().then(() => {
      setLoggedUser(getToken());
    });
  }, []);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const handleLogout = () => {
    logout();
  }

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, href: "/" },
    { text: "Transações", icon: <Paid />, href: "/transacoes", auth: true },
    { text: "Saques", icon: <MultipleStop />, href: "/saques", auth: true },
    { text: "Alavancagem", icon: <Upgrade />, href: "/alavancagem", auth: true },
    { text: "Campanhas", icon: <Campaign />, href: "/campanhas", auth: true },
    { text: "Clientes", icon: <Person />, href: "/clientes", auth: true },
    { text: "Planos", icon: <LocalOffer />, href: "/planos", auth: true },
    { text: "Usuários", icon: <ManageAccounts />, href: "/usuarios", auth: true },
    { text: "Configurações", icon: <Engineering />, href: "/configuracoes", auth: true },
    { text: "Meus Dados", icon: <AccountCircleIcon />, href: "/minha-conta", auth: true },
  ];

  return (
    <Box>
      {!isMobile && (
        <Drawer variant="permanent" sx={{ width: 250, flexShrink: 0, "& .MuiDrawer-paper": { width: 250 } }}>
          <Stack direction={'row'} alignItems="center" spacing={1} sx={{ p: 2 }} justifyContent={'space-around'}>
            <Link href="/" passHref>
              <img src={logo.src} alt="logo" width={140} />
            </Link>
            <IconButton size="small" aria-label="sair" onClick={() => handleLogout()}>
              <LogoutIcon color="error" sx={{ width: 20, height: 20 }} />
            </IconButton>
          </Stack>

          {loggedUser && (
            <Box sx={{ pb: 2, px: 4 }}>
              <Stack sx={{ py: 1, px: 1, border: '0.5px solid #ccc', borderRadius: 1 }}>
                <Typography variant="body2" fontWeight={500}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: '#98a2b3' }}>Usuário:</span> {truncateText(loggedUser.name, 12)}
                </Typography>
              </Stack>
            </Box>
          )}

          <Divider />

          <List>
            {menuItems.map(({ text, icon, href, auth }) => (
              (!auth || loggedUser) && (
                <ListItem 
                  button 
                  component={Link} 
                  href={href} 
                  key={text} 
                  sx={{
                    color: router.pathname === href ? theme.palette.primary.main : 'inherit',
                    '&:hover': { bgcolor: theme.palette.action.hover }
                  }}
                >
                  <ListItemIcon sx={{ color: router.pathname === href ? theme.palette.primary.main : '#667085' }}>
                    {icon}
                  </ListItemIcon>
                  <ListItemText primary={text} />
                </ListItem>
              )
            ))}
          </List>
        </Drawer>
      )}

      {isMobile && (
        <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
          <Box sx={{ width: 240 }}>
            <Stack direction={'row'} alignItems="center" spacing={1} sx={{ p: 2 }} justifyContent={'space-around'}>
              <Link href="/" passHref>
                <img src={logo.src} alt="logo" width={140} />
              </Link>
              <IconButton size="small" aria-label="sair" onClick={() => handleLogout()}>
                <LogoutIcon color="error"/>
              </IconButton>
            </Stack>

            <List>
              {menuItems.map(({ text, icon, href, auth }) => (
                (!auth || loggedUser) && (
                  <ListItem 
                    button 
                    component={Link} 
                    href={href} 
                    key={text} 
                    onClick={toggleDrawer(false)}
                    sx={{
                      color: router.pathname === href ? theme.palette.primary.main : 'inherit'
                    }}
                  >
                    <ListItemIcon sx={{ color: router.pathname === href ? theme.palette.primary.main : 'inherit' }}>
                      {icon}
                    </ListItemIcon>
                    <ListItemText primary={text} />
                  </ListItem>
                )
              ))}
            </List>
          </Box>
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1 }}>
        <Divider />
        <AppBar position="static" elevation={0} sx={{ backgroundColor: "#fff", color: "#333" }}>
          <Container maxWidth="lg">
            <Toolbar sx={{ display: "flex", justifyContent: "flex-end" }}>
              {isMobile && (
                <IconButton color="inherit" onClick={toggleDrawer(true)}>
                  <MenuIcon />
                </IconButton>
              )}
            </Toolbar>
          </Container>
        </AppBar>
      </Box>
    </Box>
  );
}