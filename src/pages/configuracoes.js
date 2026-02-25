import { useBank } from "@/context/BankContext";
import { useLoading } from "@/context/LoadingContext";
import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  Switch,
  TextField,
  Box,
  InputAdornment,
  Stack,
  Tabs,
  Tab,
  Divider,
  InputLabel,
  Select,
  FormControl,
  MenuItem,
  Grid,
  FormHelperText,
  OutlinedInput
} from "@mui/material";
import { debounce } from "lodash";
import { formatBRL, formatCurrency, parseBRLToNumber } from "@/utils/functions";
import { useSystem } from "@/context/SystemContext";

const gatewayOptions = ["Transfeera", "ReflowPay", "Bloobank"];

export default function Configurations() {

  const { getBaasConfiguration, saveBaasConfiguration } = useBank();
  const { getConfiguration, saveConfiguration,
    getTransfeeraConfiguration,
    getReflowConfiguration,
    getReflowV2Configuration,
    getBloobankConfiguration,
    updateReflowFees,
    updateReflowV2Fees,
    updateBloobankFees,
    updateTransfeeraAcquirerFees
  } = useSystem();
  const { handleLoading, handleCloseLoading } = useLoading();

  const [systemConfig, setSystemConfig] = useState({
    Pix: 4,
    Card: 0,
    TryToGenerateCashInInOtherAcquirers: false
  });

  const [acquirerConfig, setAcquirerConfig] = useState({
    ReflowPay: { fixed: 0, variable: 0 },
    Bloobank: { fixed: 0, variable: 0 },
    Transfeera: { fixed: 0, variable: 0, baasFixed: 0, baasVariable: 0 }
  });


  const [baasConfiguration, setBaasConfiguration] = useState({
    analyseWithdraw: true,
    dailyWithdrawalLimitValue: 1000000,
    dailyWithdrawalMinimumValue: 1000
  });

  const [tabIndex, setTabIndex] = useState(0);

  const handleTabChange = (_event, newIndex) => {
    setTabIndex(newIndex);
  };

  const handleGetBAASConfiguration = async () => {
    handleLoading();
    try {
      const response = await getBaasConfiguration();
      if (response.status) {
        const {
          analyseWithdraw,
          dailyWithdrawalLimitValue,
          dailyWithdrawalMinimumValue
        } = response.data.baasConfig;
        setBaasConfiguration({
          analyseWithdraw,
          dailyWithdrawalLimitValue,
          dailyWithdrawalMinimumValue
        });
      } else {
        toast.error(response.data);
      }
    } catch (error) {
      toast.error("Erro ao carregar configuração");
    }
    handleCloseLoading();
  };

  const handleSaveBaasConfiguration = async (newConfig) => {
    try {
      const response = await saveBaasConfiguration(
        newConfig.analyseWithdraw,
        newConfig.dailyWithdrawalLimitValue,
        newConfig.dailyWithdrawalMinimumValue
      );
      if (response.status) {
        toast.success("Configuração atualizada!");
      } else {
        toast.error(response.data);
      }
    } catch (error) {
      toast.error("Erro ao salvar configuração");
    }
  };

  const handleChangeBaasConfiguration = (field, value) => {
    const updatedConfig = { ...baasConfiguration, [field]: value };
    setBaasConfiguration(updatedConfig);
    handleSaveBaasConfiguration(updatedConfig);
  };

  const handleChangeLimitValue = (e) => {
    const inputValue = e.target.value.replace(/\D/g, "");
    const numericValue = inputValue ? parseInt(inputValue) : 0;
    const updatedConfig = { ...baasConfiguration, dailyWithdrawalLimitValue: numericValue };
    setBaasConfiguration(updatedConfig);
    debouncedSaveBaasConfig(updatedConfig);
  };

  const handleChangeMinimumValue = (e) => {
    const inputValue = e.target.value.replace(/\D/g, "");
    const numericValue = inputValue ? parseInt(inputValue) : 0;
    const updatedConfig = { ...baasConfiguration, dailyWithdrawalMinimumValue: numericValue };
    setBaasConfiguration(updatedConfig);
    debouncedSaveBaasConfig(updatedConfig);
  };

  const handleSystemConfigChange = (field, value) => {
    setSystemConfig((prev) => ({ ...prev, [field]: value }));
    // TODO: call API save if needed
  };

  const handleGetConfiguration = async () => {
    handleLoading();
    const response = await getConfiguration();
    handleSystemConfigChange("Pix", response.data.pix);
    handleSystemConfigChange("TryToGenerateCashInInOtherAcquirers", response.data.tryToGenerateCashInInOtherAcquirers);
    handleCloseLoading();
  }

  const handleSaveConfiguration = async (newConfig) => {
    try {

      const response = await saveConfiguration(
        newConfig.Pix,
        newConfig.Card,
        newConfig.TryToGenerateCashInInOtherAcquirers
      );
      if (response.status) {
        toast.success("Configuração atualizada!");
      } else {
        toast.error(response.data);
      }
    } catch (error) {
      console.log(error)
      toast.error("Erro ao salvar configuração");
    }
  };

  const handleChangeGeneralConfig = (field, value) => {
    const updatedConfig = { ...systemConfig, [field]: value };
    setSystemConfig(updatedConfig);
    handleSaveConfiguration(updatedConfig);
  };

  const debouncedSaveBaasConfig = useCallback(
    debounce((updatedConfig) => handleSaveBaasConfiguration(updatedConfig), 1000),
    []
  );

  const handleAcquirerChange = (acquirer, field, value) => {
    setAcquirerConfig(prev => ({
      ...prev,
      [acquirer]: {
        ...prev[acquirer],
        [field]: value
      }
    }));
  };

  const handleGetTransfeeraConfiguration = async () => {

    const response = await getTransfeeraConfiguration();
    const transfeeraData = response.data;
    handleAcquirerChange('Transfeera', 'fixed', transfeeraData?.acquirerFixedRate ?? 0);
    handleAcquirerChange('Transfeera', 'variable', transfeeraData?.acquirerVariableRate ?? 0);
  }

  const handleGetReflowConfiguration = async () => {

    const response = await getReflowConfiguration();
    const reflowData = response.data;
    handleAcquirerChange('ReflowPay', 'fixed', reflowData?.fixedRate ?? 0);
    handleAcquirerChange('ReflowPay', 'variable', reflowData?.variableRate ?? 0);
  }

  const handleGetReflowV2Configuration = async () => {

    const response = await getReflowV2Configuration();
    const reflowV2Data = response.data;
    handleAcquirerChange('ReflowPayV2', 'fixed', reflowV2Data?.fixedRate ?? 0);
    handleAcquirerChange('ReflowPayV2', 'variable', reflowV2Data?.variableRate ?? 0);
  }

  const handleGetBloobankConfiguration = async () => {

    const response = await getBloobankConfiguration();
    const bloobankData = response.data;
    handleAcquirerChange('Bloobank', 'fixed', bloobankData?.fixedRate ?? 0);
    handleAcquirerChange('Bloobank', 'variable', bloobankData?.variableRate ?? 0);
  }

  useEffect(() => {
    handleGetConfiguration();
    handleGetBAASConfiguration();
    handleGetTransfeeraConfiguration();
    handleGetReflowConfiguration();
    handleGetReflowV2Configuration();
    handleGetBloobankConfiguration();
  }, []);

  return (
    <Stack mt={4}>
      <Stack direction={'row'} display={'flex'} justifyContent={'space-between'}>
        <Typography variant="h5" fontWeight={600} color="initial">Configurações</Typography>
      </Stack>
      <Divider sx={{ my: 1 }} />

      <Tabs value={tabIndex} onChange={handleTabChange}>
        <Tab label="Geral" />
        <Tab label="Adquirentes" />
        <Tab label="Baas" />
      </Tabs>

      {tabIndex === 0 && (
        <Box display="flex" justifyContent="start" mt={4}>
          <Card sx={{ width: 400, p: 2, boxShadow: 3 }}>
            <CardHeader title="Configurações Gerais" sx={{ textAlign: "center" }} />
            <CardContent>
              <Stack spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Gateway Pix</InputLabel>
                  <Select
                    label="Gateway Pix"
                    value={systemConfig.Pix}
                    onChange={(e) => handleChangeGeneralConfig("Pix", e.target.value)}
                  >
                    <MenuItem key={2} value={5}>ReflowPayV2</MenuItem>
                    <MenuItem key={1} value={1}>ReflowPay</MenuItem>
                    <MenuItem key={3} value={3}>Bloobank</MenuItem>
                    <MenuItem key={4} value={4}>Transfeera</MenuItem>
                  </Select>
                </FormControl>

                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Typography variant="subtitle1">Tentar gerar cash-in em outros adquirentes</Typography>
                  <Switch
                    checked={systemConfig.TryToGenerateCashInInOtherAcquirers}
                    color="primary"
                    onChange={(e) => handleChangeGeneralConfig("TryToGenerateCashInInOtherAcquirers", e.target.checked)}
                  />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      )}

      {tabIndex === 1 && (
        <Grid container mt={1} spacing={3}>
          {gatewayOptions.map((acquirer) => (
            <Grid item xs={12} md={4} key={acquirer}>
              <Card sx={{ borderRadius: 4, boxShadow: 4, overflow: 'hidden' }}>
                <CardHeader
                  title={acquirer}
                  action={<Typography variant="body2" color="text.secondary">⚙️</Typography>}
                  sx={{
                    backgroundColor: '#f5f7fa', textAlign: 'left', py: 1.5, px: 2,
                    '& .MuiCardHeader-title':
                      { fontWeight: 600, fontSize: '1rem' }
                  }}
                />
                <CardContent sx={{ p: 2 }}>
                  <Stack spacing={2}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography>Taxa Fixa</Typography>
                      <FormControl sx={{ m: 1 }} variant="outlined">
                        <OutlinedInput
                          id="outlined-adornment-weight"
                          startAdornment={<InputAdornment position="start">R$</InputAdornment>}
                          aria-describedby="outlined-weight-helper-text"
                          inputProps={{
                            'aria-label': 'Taxa Fixa',
                          }}
                          type="number"
                          value={acquirerConfig[acquirer].fixed}
                          onChange={(e) => {
                            handleAcquirerChange(acquirer, 'fixed', e.target.value);
                            if (acquirer === 'ReflowPay') {
                              updateReflowFees(
                                parseFloat(e.target.value) || 0,
                                parseFloat(acquirerConfig[acquirer].variable) || 0
                              );
                            }
                            else if (acquirer === 'ReflowPayV2') {
                              updateReflowV2Fees(
                                parseFloat(e.target.value) || 0,
                                parseFloat(acquirerConfig[acquirer].variable) || 0
                              );
                            }
                            else if(acquirer == 'Bloobank'){
                              updateBloobankFees(
                                parseFloat(e.target.value) || 0,
                                parseFloat(acquirerConfig[acquirer].variable) || 0
                              );
                            }
                            else if(acquirer == 'Transfeera'){
                              updateTransfeeraAcquirerFees(
                                parseFloat(e.target.value) || 0,
                                parseFloat(acquirerConfig[acquirer].variable) || 0
                              );
                            }
                          }}
                          sx={{ width: 150 }}
                          size="small"
                        />
                      </FormControl>
                    </Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography>Taxa Variável</Typography>
                      <FormControl sx={{ m: 1 }} variant="outlined">
                        <OutlinedInput
                          id="outlined-adornment-weight"
                          startAdornment={<InputAdornment position="start">%</InputAdornment>}
                          aria-describedby="outlined-weight-helper-text"
                          inputProps={{
                            'aria-label': 'Taxa variável',
                          }}
                          type="number"
                          value={acquirerConfig[acquirer].variable}
                          onChange={(e) => {
                            handleAcquirerChange(acquirer, 'variable', e.target.value);
                            if (acquirer === 'ReflowPay') {
                              updateReflowFees(
                                parseFloat(acquirerConfig[acquirer].fixed) || 0,
                                parseFloat(e.target.value) || 0
                              );
                            }
                            if (acquirer === 'ReflowPayV2') {
                              updateReflowV2Fees(
                                parseFloat(acquirerConfig[acquirer].fixed) || 0,
                                parseFloat(e.target.value) || 0
                              );
                            }
                            else if(acquirer == 'Bloobank'){
                              updateBloobankFees(
                                parseFloat(acquirerConfig[acquirer].fixed) || 0,
                                parseFloat(e.target.value) || 0
                              );
                            }
                            else if(acquirer == 'Transfeera'){
                              updateTransfeeraAcquirerFees(
                                parseFloat(acquirerConfig[acquirer].fixed) || 0,
                                parseFloat(e.target.value) || 0
                              );
                            }
                          }}
                          sx={{ width: 150 }}
                          size="small"
                        />
                      </FormControl>

                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}


      {tabIndex === 2 && (
        <Box display="flex" justifyContent="start" mt={4}>
          <Card sx={{ width: 400, p: 2, boxShadow: 3 }}>
            <CardHeader title="Configuração BAAS" sx={{ textAlign: "center" }} />
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="subtitle1">Analisar saques</Typography>
                <Switch
                  checked={baasConfiguration.analyseWithdraw}
                  color="primary"
                  onChange={(e) => handleChangeBaasConfiguration("analyseWithdraw", e.target.checked)}
                />
              </Box>

              <Stack spacing={2}>
                <TextField size="small"
                  label="Limite diário de saque"
                  variant="outlined"
                  fullWidth
                  value={formatCurrency(`${baasConfiguration.dailyWithdrawalLimitValue}`)}
                  onChange={handleChangeLimitValue}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">R$</InputAdornment>
                  }}
                />
                <TextField size="small"
                  label="Saque mínimo"
                  variant="outlined"
                  fullWidth
                  value={formatCurrency(`${baasConfiguration.dailyWithdrawalMinimumValue}`)}
                  onChange={handleChangeMinimumValue}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">R$</InputAdornment>
                  }}
                />
              </Stack>
            </CardContent>
          </Card>
        </Box>
      )}
    </Stack>
  );
}