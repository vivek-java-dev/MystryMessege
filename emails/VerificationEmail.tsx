import {
  Html,
  Head,
  Font,
  Preview,
  Heading,
  Row,
  Section,
  Text,
  Button,
} from '@react-email/components';

interface VerificationEmailProps {
  username: string;
  otp: string;
  verificationUrl: string;
}

export default function VerificationEmail({ username, otp, verificationUrl }: VerificationEmailProps) {
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <title>Verify Your Account - Mystry Message</title>
        <Font
          fontFamily="Roboto"
          fallbackFontFamily="Verdana"
          webFont={{
            url: 'https://fonts.gstatic.com/s/roboto/v27/KFOmCnqEu92Fr1Mu4mxKKTU1Kg.woff2',
            format: 'woff2',
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Preview>Hello {username}, verify your Mystry Message account</Preview>
      <Section style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <Row>
          <Heading as="h2" style={{ color: '#333', marginBottom: '20px' }}>
            Hello {username}! 👋
          </Heading>
        </Row>
        <Row>
          <Text style={{ fontSize: '16px', lineHeight: '24px', color: '#555', marginBottom: '20px' }}>
            Thank you for registering with Mystry Message! To complete your registration, please use the verification code below:
          </Text>
        </Row>
        <Row style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Text style={{ 
            fontSize: '32px', 
            fontWeight: 'bold', 
            color: '#007bff', 
            letterSpacing: '8px',
            backgroundColor: '#e3f2fd',
            padding: '15px 25px',
            borderRadius: '8px',
            display: 'inline-block'
          }}>
            {otp}
          </Text>
        </Row>
        <Row style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Button
            href={verificationUrl}
            style={{ 
              backgroundColor: '#007bff',
              color: '#ffffff',
              padding: '12px 30px',
              borderRadius: '6px',
              textDecoration: 'none',
              fontSize: '16px',
              fontWeight: 'bold',
              display: 'inline-block'
            }}
          >
            Verify My Account
          </Button>
        </Row>
        <Row>
          <Text style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
            <strong>Or copy and paste this link in your browser:</strong>
          </Text>
          <Text style={{ fontSize: '14px', color: '#007bff', wordBreak: 'break-all' }}>
            {verificationUrl}
          </Text>
        </Row>
        <Row style={{ marginTop: '30px' }}>
          <Text style={{ fontSize: '14px', color: '#666', fontStyle: 'italic' }}>
            This verification code will expire in 1 hour. If you did not request this code, please ignore this email.
          </Text>
        </Row>
      </Section>
    </Html>
  );
}