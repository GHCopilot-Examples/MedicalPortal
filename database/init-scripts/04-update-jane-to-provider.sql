-- Update Jane Smith to be a provider account
UPDATE users 
SET role = 'provider', 
    member_id = 'PRV002'
WHERE email = 'jane.smith@email.com';
