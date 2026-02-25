import React, { useEffect, useState } from 'react';
import { Card, CardContent, Typography, Box, Chip, Button, Link, Skeleton, Stack }
  from "@mui/material";
import { ArrowForward, CardGiftcard } from '@mui/icons-material';
import { formatCurrency, getTotalDonations, truncateText } from '../utils/functions';

import { ProgressBarWithLabel } from './progressbar-with-label';
import Carousel from 'react-material-ui-carousel';

export default function DonationCardV2({
  isLoading, title, slug, goalAmount, donations, category, medias
}) {

  const [images, setImages] = useState([]);

  const [totalOfDonationsInBRL, setTotalOfDonationsInBRL] = useState(0);
  const [progressPercent, setProgressPercent] = useState(0);
  const [totalOfSupporters, setTotalOfSupporters] = useState(0);
  const [supporters, setSupporters] = useState();
  const [totalSmallDonation, setTotalSmallDonation] = useState(0);

  const handleGetFileUrl = async () => {

    medias.forEach(async (media) => {
      const response = await fetch(`/api/get-file?filekey=${media}`);
      const data = await response.json();
      if (response.ok) {
        setImages((prev) => Array.isArray(prev) ? [...prev, data.fileUrl] : [data.fileUrl]);
      }
    });
  }

  useEffect(() => {
    if (donations) {

      const smallDonations = donations.filter(x => x.status === 1 && x.type === 1);
      const sumTotalSmallDonations = smallDonations.reduce((acc, donation) => acc + donation.amount, 0);

      setTotalSmallDonation(sumTotalSmallDonations);

      const financialGoalInCents = Math.round(goalAmount * 100);

      const { totalInCents, totalSupporters, supporters } = getTotalDonations(donations);
      setTotalOfSupporters(totalSupporters);
      setSupporters(supporters);
      setTotalOfDonationsInBRL(formatCurrency(`${totalInCents}`));

      const progress = (totalInCents / financialGoalInCents) * 100;
      setProgressPercent(progress.toFixed(2));
    }
  }, [donations])

  useEffect(() => {
    if (medias) {
      handleGetFileUrl();
    }
  }, [medias])

  if (isLoading) {
    return (
      <Card sx={{ maxWidth: 400, borderRadius: 2, overflow: 'hidden' }}>
        <Box sx={{ position: 'relative' }}>
          <Skeleton variant="rectangular" height={200} width="100%" />
          <Skeleton
            variant="rectangular"
            width={80}
            height={24}
            sx={{ position: 'absolute', right: 16, bottom: -12, borderRadius: 1 }}
          />
        </Box>
        <CardContent sx={{ p: 3 }}>
          <Skeleton variant="text" width="70%" height={32} />
          <Skeleton variant="text" width="100%" height={16} sx={{ mt: 1 }} />
          <Skeleton variant="rectangular" width="100%" height={8} sx={{ mt: 2 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Box>
              <Skeleton variant="text" width={80} height={16} />
              <Skeleton variant="text" width={100} height={24} sx={{ mt: 1 }} />
            </Box>
            <Box>
              <Skeleton variant="text" width={80} height={16} />
              <Skeleton variant="text" width={100} height={24} sx={{ mt: 1 }} />
            </Box>
          </Box>
          <Skeleton
            variant="rectangular"
            width="100%"
            height={48}
            sx={{ mt: 2, borderRadius: 1 }}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ maxWidth: 400, borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ position: 'relative' }}>
        <Box sx={{
          position: 'absolute',
          zIndex: 999,
          top: 5,
          left: 20,
          backgroundColor: 'rgba(0,0,0, 0.2)',
          py: 0.5,
          px: 1,
          borderRadius: 10,
          display: 'flex',
          alignItems: 'center',
        }}>

          <Stack direction={'row'} spacing={1} alignContent={'center'}>
            <CardGiftcard color="light" fontSize="small" />
            <Typography variant="body2" fontWeight={700} color="white" display={'flex'} alignContent={'center'}>
              {totalSmallDonation}
            </Typography>
          </Stack>
        </Box>
        <Carousel
          indicators={false}
          swipe={true}
          sx={{ height: 200, overflow: 'hidden' }}
        >
          {(images.length === 0 ? ['/assets/images/img_loading.png'] : images).map((image, index) => (
            <Box
              key={index}
              component="img"
              src={image}
              alt={`Campaign image ${index + 1}`}
              sx={{ height: 200, width: '100%', objectFit: 'cover' }}
            />
          ))}
        </Carousel>
        <Chip
          label={category}
          sx={{
            position: 'absolute',
            right: 16,
            bottom: -12,
            bgcolor: 'primary.main',
            color: 'white',
            fontWeight: 500,
            fontSize: '0.875rem',
            borderTopLeftRadius: 4,
            borderTopRightRadius: 4,
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            zIndex: 999
          }}
        />
      </Box>
      <CardContent sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="subtitle1" component="h4" sx={{ fontWeight: 500 }}>
            {truncateText(title, 30)}
          </Typography>
        </Box>
        <Box sx={{ py: 1 }}>
          <ProgressBarWithLabel
            progress={progressPercent}
          />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, mb: 3 }}>
          <Box>
            <Typography variant="caption" color="primary" sx={{ fontWeight: 500 }}>
              Arrecadado
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
              R$ {formatCurrency(`${totalOfDonationsInBRL}`)}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="primary" sx={{ fontWeight: 500 }}>
              Meta
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
              R${formatCurrency(`${goalAmount}`)}
            </Typography>
          </Box>
        </Box>
        <Link href={`/vaquinha/${slug}`}>
          <Button
            variant="contained"
            fullWidth
            endIcon={<ArrowForward />}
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
            Saber mais
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
