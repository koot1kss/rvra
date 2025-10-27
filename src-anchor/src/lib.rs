use anchor_lang::prelude::*;

declare_id!("B2Sj5CsvGJvYEVUgF1ZBnWsBzWuHRQLrgMSJDjBU5hWA");

#[program]
pub mod event_ticketing {
    use super::*;

    pub fn create_event(
        ctx: Context<CreateEvent>,
        title: String,
        description: String,
        date: String,
        location: String,
        tickets_total: u32,
        image_url: String,
        price: u64,
    ) -> Result<()> {
        let event = &mut ctx.accounts.event;
        event.organizer = ctx.accounts.organizer.key();
        event.title = title;
        event.description = description;
        event.date = date;
        event.location = location;
        event.tickets_total = tickets_total;
        event.tickets_sold = 0;
        event.image_url = image_url;
        event.price = price;
        event.bump = ctx.bumps.event;
        Ok(())
    }

    pub fn update_event(
        ctx: Context<UpdateEvent>,
        title: String,
        description: String,
        date: String,
        location: String,
        image_url: String,
    ) -> Result<()> {
        let event = &mut ctx.accounts.event;
        event.title = title;
        event.description = description;
        event.date = date;
        event.location = location;
        event.image_url = image_url;
        Ok(())
    }

    pub fn delete_event(_ctx: Context<DeleteEvent>) -> Result<()> {
        Ok(())
    }

    pub fn buy_ticket(ctx: Context<BuyTicket>) -> Result<()> {
        let event = &mut ctx.accounts.event;
        
        require!(
            event.tickets_sold < event.tickets_total,
            ErrorCode::SoldOut
        );

        let ticket = &mut ctx.accounts.ticket;
        ticket.event = event.key();
        ticket.owner = ctx.accounts.buyer.key();
        ticket.ticket_number = event.tickets_sold;
        ticket.bump = ctx.bumps.ticket;

        let transfer_instruction = anchor_lang::solana_program::system_instruction::transfer(
            &ctx.accounts.buyer.key(),
            &ctx.accounts.organizer.key(),
            event.price,
        );

        anchor_lang::solana_program::program::invoke(
            &transfer_instruction,
            &[
                ctx.accounts.buyer.to_account_info(),
                ctx.accounts.organizer.to_account_info(),
            ],
        )?;

        event.tickets_sold += 1;
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(title: String)]
pub struct CreateEvent<'info> {
    #[account(
        init,
        payer = organizer,
        space = 8 + Event::INIT_SPACE,
        seeds = [b"event", organizer.key().as_ref(), title.as_bytes()],
        bump
    )]
    pub event: Account<'info, Event>,
    #[account(mut)]
    pub organizer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UpdateEvent<'info> {
    #[account(
        mut,
        has_one = organizer,
    )]
    pub event: Account<'info, Event>,
    pub organizer: Signer<'info>,
}

#[derive(Accounts)]
pub struct DeleteEvent<'info> {
    #[account(
        mut,
        has_one = organizer,
        close = organizer
    )]
    pub event: Account<'info, Event>,
    #[account(mut)]
    pub organizer: Signer<'info>,
}

#[derive(Accounts)]
pub struct BuyTicket<'info> {
    #[account(mut)]
    pub event: Account<'info, Event>,
    #[account(
        init,
        payer = buyer,
        space = 8 + Ticket::INIT_SPACE,
        seeds = [b"ticket", event.key().as_ref(), event.tickets_sold.to_le_bytes().as_ref()],
        bump
    )]
    pub ticket: Account<'info, Ticket>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    /// CHECK: This is the event organizer account
    #[account(mut)]
    pub organizer: AccountInfo<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Event {
    pub organizer: Pubkey,
    #[max_len(100)]
    pub title: String,
    #[max_len(500)]
    pub description: String,
    #[max_len(50)]
    pub date: String,
    #[max_len(200)]
    pub location: String,
    pub tickets_total: u32,
    pub tickets_sold: u32,
    #[max_len(200)]
    pub image_url: String,
    pub price: u64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Ticket {
    pub event: Pubkey,
    pub owner: Pubkey,
    pub ticket_number: u32,
    pub bump: u8,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Event is sold out")]
    SoldOut,
}
